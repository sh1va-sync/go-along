import { Redirect } from 'expo-router';
import type { ReactNode } from 'react';
import { ActivityIndicator } from 'react-native-paper';
import { AppButton } from '@/src/components/ui';
import { AuthLayout, AuthLink } from './auth-layout';
import { privateDestination } from './route-policy';
import { useSession } from './session-provider';

export function SessionPending() {
  const { state, restore } = useSession();
  if (state.kind === 'unavailable') {
    return <AuthLayout title="Couldn’t restore your session" description="Check your connection and try again.">
      <AppButton onPress={() => void restore()}>Try again</AppButton>
      <AuthLink href="/login">Sign in</AuthLink>
      <AuthLink href="/explore">Explore as a guest</AuthLink>
    </AuthLayout>;
  }
  return <AuthLayout title="Getting goAlong ready"><ActivityIndicator accessibilityLabel="Checking session" /></AuthLayout>;
}

export function AccountGate({ path, children }: { path: string; children: ReactNode }) {
  const { state } = useSession();
  if (state.kind === 'loading' || state.kind === 'unavailable') return <SessionPending />;
  const redirect = privateDestination(path, state.kind === 'signedIn' ? state.owner : undefined);
  return redirect ? <Redirect href={redirect} /> : children;
}
