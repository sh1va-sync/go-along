import { useQuery, useQueryClient } from '@tanstack/react-query';
import { View } from 'react-native';
import { Switch, Text } from 'react-native-paper';
import { useSession } from '@/src/features/auth/session-provider';
import { accountApi } from '@/src/services/api/account';
import type { Preferences } from '@/src/services/api/account';
import { colors, spacing } from '@/src/theme/tokens';
import { QueryFeedback, SettingsCard, useSettingsAction } from './settings-ui';

export function PreferenceSettings({ ownerId }: { ownerId: string }) {
  const { authenticated } = useSession();
  const cache = useQueryClient();
  const action = useSettingsAction();
  const key = ['account', ownerId, 'preferences'];
  const query = useQuery({ queryKey: key, queryFn: () => authenticated(accountApi.preferences) });
  const data = query.data;
  if (!data || query.isError) return <QueryFeedback pending={query.isPending}
    message="Try again to load your privacy and notification choices." retry={() => void query.refetch()} />;

  function toggle(field: keyof Preferences, value: boolean) {
    void action.run(async () => {
      const saved = await authenticated((token) => accountApi.updatePreferences(token, { [field]: value }));
      cache.setQueryData(key, saved);
      await Promise.all([
        cache.invalidateQueries({ queryKey: ['account', ownerId, 'profile'] }),
        cache.invalidateQueries({ queryKey: ['public-profile', ownerId] }),
      ]);
    }, 'Your preference could not be saved. Try again.', 'Preference saved.');
  }
  const row = (field: keyof Preferences, label: string, description: string) =>
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 48 }}>
      <View style={{ flex: 1, gap: spacing.xs }}>
        <Text variant="titleMedium">{label}</Text><Text style={{ color: colors.muted }}>{description}</Text>
      </View>
      <Switch accessibilityLabel={label} disabled={action.busy} value={data[field]} onValueChange={(value) => toggle(field, value)} />
    </View>;
  return <>
    <SettingsCard title="Privacy">{row('publicProfile', 'Public profile', 'Allow others to see your display name, bio, verification badge and photo.')}</SettingsCard>
    <SettingsCard title="Notifications">
      {row('emailNotifications', 'Email notifications', 'Receive optional ride and community updates by email.')}
      {row('pushNotifications', 'Push notifications', 'Choose whether to receive optional app notifications.')}
      <Text variant="bodySmall">These choices are saved now. Ride and push notification delivery will be enabled in a later phase.</Text>
    </SettingsCard>
    {action.feedback}
  </>;
}
