import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { AppState, Platform } from 'react-native';
import { useQueryClient } from '@tanstack/react-query';
import { ApiError } from '@/src/services/api/auth-errors';
import { onboardingApi } from '@/src/services/api/onboarding';
import type { ProfileUpdate, Owner } from '@/src/services/api/onboarding';
import { sessionApi } from '@/src/services/api/session';

export type AuthState =
  | { kind: 'loading' | 'guest' | 'unavailable' }
  | { kind: 'signedIn'; owner: Owner };

type Credential = { accessToken: string; expiresIn: number };
type Session = { owner: Owner; token: string; expiresAt: number };

interface AccountActions {
  state: AuthState;
  restore(): Promise<void>;
  login(email: string, password: string): Promise<Owner>;
  complete(body: ProfileUpdate): Promise<Owner>;
  verify(code: string): Promise<Owner | undefined>;
  reset(code: string, password: string): Promise<void>;
  logout(all?: boolean): Promise<void>;
  authenticated<T>(action: (token: string) => Promise<T>): Promise<T>;
}

const AuthContext = createContext<AccountActions | null>(null);
const signedOut = (error: unknown) => error instanceof ApiError && error.status === 401;

export function SessionProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ kind: 'loading' });
  const session = useRef<Session | null>(null);
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const restoring = useRef<Promise<void> | null>(null);
  const revision = useRef(0);
  const channel = useRef<BroadcastChannel | null>(null);
  const queryClient = useQueryClient();

  const clear = useCallback((kind: 'guest' | 'unavailable' | 'loading' = 'guest') => {
    revision.current++;
    session.current = null;
    queryClient.clear();
    setState({ kind });
  }, [queryClient]);

  const publish = () => channel.current?.postMessage('account-changed');

  const run = useCallback(<T,>(operation: (version: number) => Promise<T>): Promise<T> => {
    const version = revision.current;
    const result = queue.current.then(() => {
      if (version !== revision.current) throw new Error('Account changed');
      return operation(version);
    });
    queue.current = result.then(() => undefined, () => undefined);
    return result;
  }, []);

  const commit = useCallback((owner: Owner, credential: Credential, version: number): Session => {
    if (version !== revision.current) throw new Error('Account changed');
    const next = { owner, token: credential.accessToken, expiresAt: Date.now() + credential.expiresIn * 1000 };
    session.current = next;
    setState({ kind: 'signedIn', owner });
    return next;
  }, []);

  const renew = useCallback(async (version: number, expectedId?: string) => {
    const credential = await sessionApi.refresh();
    const owner = await onboardingApi.owner(credential.accessToken);
    if (expectedId && owner.id !== expectedId) {
      if (version === revision.current) clear();
      throw new Error('Account changed. Sign in again.');
    }
    return commit(owner, credential, version);
  }, [clear, commit]);

  const restore = useCallback(() => {
    if (restoring.current) return restoring.current;
    setState({ kind: 'loading' });
    const pending = run(async (version) => {
      try {
        await renew(version, session.current?.owner.id);
      } catch (error) {
        if (version === revision.current) {
          const kind = signedOut(error) ? 'guest' : 'unavailable';
          if (session.current) clear(kind);
          else setState({ kind });
        }
      }
    }).finally(() => { restoring.current = null; });
    restoring.current = pending;
    return pending;
  }, [clear, renew, run]);

  useEffect(() => {
    if (Platform.OS === 'web' && typeof BroadcastChannel !== 'undefined') {
      const browserChannel = new BroadcastChannel('goalong-auth-state');
      browserChannel.onmessage = ({ data }: MessageEvent<unknown>) => {
        if (data === 'account-changed') clear();
      };
      channel.current = browserChannel;
    }
    void restore().catch(() => undefined);
    const listener = AppState.addEventListener('change', (next) => {
      if (next === 'active' && session.current && session.current.expiresAt <= Date.now() + 15_000) {
        void restore().catch(() => undefined);
      }
    });
    return () => {
      channel.current?.close();
      channel.current = null;
      listener.remove();
    };
  }, [clear, restore]);

  async function withToken<T>(version: number, action: (token: string) => Promise<T>): Promise<T> {
    const active = session.current;
    if (!active) throw new ApiError(401);
    try {
      const current = active.expiresAt > Date.now() + 15_000 ? active : await renew(version, active.owner.id);
      if (version !== revision.current) throw new Error('Account changed');
      try {
        return await action(current.token);
      } catch (error) {
        if (!signedOut(error) || current !== active) throw error;
        const updated = await renew(version, active.owner.id);
        return await action(updated.token);
      }
    } catch (error) {
      if (version === revision.current && signedOut(error)) clear();
      throw error;
    }
  }

  const actions: AccountActions = {
    state,
    restore,
    authenticated: (action) => {
      const ownerId = state.kind === 'signedIn' ? state.owner.id : undefined;
      return run(async (version) => {
        if (!ownerId || session.current?.owner.id !== ownerId) throw new ApiError(401);
        const result = await withToken(version, action);
        if (version !== revision.current) throw new Error('Account changed');
        return result;
      });
    },
    login: (email, password) => run(async (version) => {
      const credential = await sessionApi.login(email, password);
      try {
        const owner = await onboardingApi.owner(credential.accessToken);
        queryClient.clear();
        commit(owner, credential, version);
        return owner;
      } catch (error) {
        if (revision.current === version) clear('unavailable');
        throw error;
      } finally {
        publish();
      }
    }),
    complete: (body) => {
      const ownerId = state.kind === 'signedIn' ? state.owner.id : undefined;
      return run(async (version) => {
        if (!ownerId || session.current?.owner.id !== ownerId) throw new ApiError(401);
        const owner = await withToken(version, (token) => onboardingApi.complete(body, token));
        if (revision.current !== version || !session.current) throw new Error('Account changed');
        session.current = { ...session.current, owner };
        setState({ kind: 'signedIn', owner });
        return owner;
      });
    },
    verify: (code) => run(async (version) => {
      await onboardingApi.verify(code);
      if (!session.current) return;
      const owner = await withToken(version, onboardingApi.owner);
      if (revision.current === version && session.current) {
        session.current = { ...session.current, owner };
        setState({ kind: 'signedIn', owner });
      }
      return owner;
    }),
    reset: (code, password) => run(async () => {
      await onboardingApi.reset(code, password);
      clear();
      publish();
    }),
    logout: (all = false) => run(async (version) => {
      if (all) await withToken(version, sessionApi.logoutAll);
      else await sessionApi.logout();
      if (version === revision.current) clear();
      publish();
    }),
  };
  return <AuthContext.Provider value={actions}>{children}</AuthContext.Provider>;
}

export function useSession() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('SessionProvider is missing');
  return value;
}
