import { Platform } from 'react-native';
import { z } from 'zod';
import { refreshCredential } from '../storage/refreshCredential';
import { apiBaseUrl } from './config';
import { ApiError } from './auth-errors';

const responseSchema = z.object({
  accessToken: z.string().min(1),
  expiresIn: z.number().int().positive(),
  refreshToken: z.string().min(1).optional(),
});
const web = Platform.OS === 'web';
let pending: Promise<unknown> = Promise.resolve();

function serialize<T>(action: () => Promise<T>): Promise<T> {
  const next = pending.then(() => {
    if (!web) return action();
    if (!navigator.locks) throw new Error('Web sessions require a secure browser context with Web Locks support');
    return navigator.locks.request('goalong-auth-session', action);
  });
  pending = next.then(() => undefined, () => undefined);
  return next;
}

async function post(path: string, body: object, accessToken?: string) {
  const base = apiBaseUrl(process.env.EXPO_PUBLIC_API_BASE_URL);
  return fetch(`${base}/auth/${path}`, {
    method: 'POST',
    credentials: web ? 'include' : 'omit',
    headers: {
      'Content-Type': 'application/json',
      ...(web ? { 'X-goAlong-CSRF': '1' } : {}),
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    },
    body: JSON.stringify(body),
  });
}

async function accept(response: Response) {
  if (!response.ok) throw new ApiError(response.status);
  const { accessToken, expiresIn, refreshToken } = responseSchema.parse(await response.json());
  if (web && refreshToken !== undefined) throw new Error('Unexpected web refresh credential');
  if (!web) {
    if (!refreshToken) throw new Error('Missing native refresh credential');
    await refreshCredential.set(refreshToken);
  }
  return { accessToken, expiresIn };
}

async function refreshBody() {
  if (web) return {};
  const refreshToken = await refreshCredential.get();
  return refreshToken ? { refreshToken } : {};
}

export const sessionApi = {
  login: (email: string, password: string) =>
    serialize(async () => accept(await post('login', { email, password }))),
  refresh: () => serialize(async () => {
    const response = await post('refresh', await refreshBody());
    if (response.status === 401 && !web) await refreshCredential.clear();
    return accept(response);
  }),
  logout: () => serialize(async () => {
    const response = await post('logout', await refreshBody());
    if (!response.ok) throw new ApiError(response.status);
    if (!web) await refreshCredential.clear();
  }),
  logoutAll: (accessToken: string) => serialize(async () => {
    const response = await post('logout-all', {}, accessToken);
    if (!response.ok) throw new ApiError(response.status);
    if (!web) await refreshCredential.clear();
  }),
};
