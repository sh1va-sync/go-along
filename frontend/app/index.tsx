import { Redirect } from 'expo-router';
import { SessionPending } from '@/src/features/auth/account-gate';
import { Welcome } from '@/src/features/auth/auth-layout';
import { accountDestination } from '@/src/features/auth/route-policy';
import { useSession } from '@/src/features/auth/session-provider';

export default function Home() {
  const { state } = useSession();
  if (state.kind === 'signedIn') return <Redirect href={accountDestination(state.owner)} />;
  if (state.kind === 'unavailable') return <SessionPending />;
  return <Welcome />;
}
