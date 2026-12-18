import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { Text } from 'react-native-paper';
import { Screen } from '@/src/components/screen';
import { AppButton, StatePanel } from '@/src/components/ui';
import { AuthLink } from '@/src/features/auth/auth-layout';
import { useSession } from '@/src/features/auth/session-provider';
import { authError } from '@/src/services/api/auth-errors';

export default function Profile() {
  const { state, logout } = useSession();
  const router = useRouter();
  const lock = useRef(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  if (state.kind !== 'signedIn') return null;
  const { owner } = state;

  async function signOut(all: boolean) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setMessage('');
    try {
      await logout(all);
      router.replace('/');
    } catch (error) {
      setMessage(authError(error, 'Could not sign out. Try again.'));
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  return <Screen title={owner.fullName} description={owner.email}>
    <Text>{owner.emailVerified ? 'Email verified' : 'Email verification pending'}</Text>
    {!owner.emailVerified && <AuthLink href="/verify-email">Verify email</AuthLink>}
    <AuthLink href="/complete-profile">{owner.profileComplete ? 'Edit profile' : 'Complete profile'}</AuthLink>
    <AuthLink href={{ pathname: '/public-profile', params: { id: owner.id } }}>View public profile</AuthLink>
    <AuthLink href="/settings">Account settings</AuthLink>
    <AuthLink href="/vehicles">Manage vehicles</AuthLink>
    {message ? <StatePanel kind="error" title="Sign out failed" message={message} /> : null}
    <AppButton mode="outlined" disabled={busy} onPress={() => void signOut(false)}>Sign out</AppButton>
    <AppButton mode="text" disabled={busy} onPress={() => void signOut(true)}>Sign out everywhere</AppButton>
  </Screen>;
}
