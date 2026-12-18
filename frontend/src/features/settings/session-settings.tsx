import { useInfiniteQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { Text } from 'react-native-paper';
import { useSession } from '@/src/features/auth/session-provider';
import { AppButton, StatePanel } from '@/src/components/ui';
import { accountApi } from '@/src/services/api/account';
import { colors, spacing } from '@/src/theme/tokens';
import { displayTime, QueryFeedback, SettingsCard, useSettingsAction } from './settings-ui';

const labels = { web: 'Web browser', native: 'Mobile app', unknown: 'Earlier session' };

export function SessionSettings({ ownerId }: { ownerId: string }) {
  const { authenticated, logout } = useSession();
  const cache = useQueryClient();
  const router = useRouter();
  const action = useSettingsAction();
  const [confirmation, confirm] = useState<string>();
  const key = ['account', ownerId, 'sessions'];
  const query = useInfiniteQuery({
    queryKey: key, initialPageParam: 0,
    queryFn: ({ pageParam }) => authenticated((token) => accountApi.sessions(token, pageParam)),
    getNextPageParam: (page) => page.nextOffset,
    staleTime: 0,
  });
  const sessions = query.data?.pages.flatMap(({ items }) => items) ?? [];
  function signOut(all: boolean) {
    void action.run(async () => { await logout(all); router.replace('/'); }, 'Try signing out again.');
  }
  return <>
    <Text>Review signed-in sessions. Ending another session immediately revokes its access.</Text>
    <AppButton mode="text" disabled={action.busy || query.isFetching} onPress={() => void query.refetch()}>Refresh sessions</AppButton>
    {query.isError || query.isPending ? <QueryFeedback pending={query.isPending}
      message="Try again to load your active sessions." retry={() => void query.refetch()} /> : <>
      {sessions.length === 0 && <StatePanel title="No active sessions" message="Refresh the list or sign in again." />}
      {sessions.map((session) => <SettingsCard key={session.id} title={session.current ? 'Current session' : labels[session.clientType]}>
        {session.current && <Text>{labels[session.clientType]}</Text>}
        <Text>Signed in {displayTime(session.createdAt)}</Text>
        <Text>Last refreshed {displayTime(session.lastRefreshedAt)}</Text>
        <Text>Expires {displayTime(session.expiresAt)}</Text>
        {session.current ? <AppButton mode="outlined" disabled={action.busy} onPress={() => signOut(false)}>Sign out</AppButton>
          : confirmation === session.id ? <View style={{ gap: spacing.sm }}>
            <Text>End this session?</Text>
            <AppButton mode="outlined" disabled={action.busy} onPress={() => confirm(undefined)}>Keep session</AppButton>
            <AppButton buttonColor={colors.error} disabled={action.busy} onPress={() => void action.run(async () => {
              await authenticated((token) => accountApi.revoke(token, session.id));
              await cache.invalidateQueries({ queryKey: key });
              confirm(undefined);
            }, 'Try ending this session again.', 'Session ended.')}>Confirm sign out</AppButton>
          </View> : <AppButton mode="outlined" disabled={action.busy}
            accessibilityLabel={'End ' + labels[session.clientType] + ' signed in ' + displayTime(session.createdAt)}
            onPress={() => confirm(session.id)}>End session</AppButton>}
      </SettingsCard>)}
      {query.hasNextPage && <AppButton mode="outlined" disabled={query.isFetchingNextPage || action.busy}
        loading={query.isFetchingNextPage} onPress={() => void query.fetchNextPage()}>Load more sessions</AppButton>}
    </>}
    {confirmation === 'all' ? <StatePanel title="Sign out everywhere?" message="All sessions, including this one, will end."
      action={<View style={{ gap: spacing.sm }}>
        <AppButton mode="outlined" disabled={action.busy} onPress={() => confirm(undefined)}>Keep sessions</AppButton>
        <AppButton buttonColor={colors.error} disabled={action.busy} onPress={() => signOut(true)}>Confirm sign out everywhere</AppButton>
      </View>} /> : <AppButton disabled={action.busy} mode="outlined" onPress={() => confirm('all')}>Sign out everywhere</AppButton>}
    {action.feedback}
  </>;
}
