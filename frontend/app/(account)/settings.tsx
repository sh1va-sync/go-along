import { useState } from 'react';
import { Text } from 'react-native-paper';
import { AccountGate } from '@/src/features/auth/account-gate';
import { AuthLink } from '@/src/features/auth/auth-layout';
import { useSession } from '@/src/features/auth/session-provider';
import { AppButton } from '@/src/components/ui';
import { PersonalSettings } from '@/src/features/settings/personal-settings';
import { PreferenceSettings } from '@/src/features/settings/preference-settings';
import { ContactSettings } from '@/src/features/settings/contact-settings';
import { SessionSettings } from '@/src/features/settings/session-settings';
import { DeletionSettings } from '@/src/features/settings/deletion-settings';
import { SettingsCard, SettingsLayout } from '@/src/features/settings/settings-ui';

const sections = [
  { key: 'personal', title: 'Personal information', description: 'Photo, name, bio, phone and home city' },
  { key: 'preferences', title: 'Privacy and notifications', description: 'Manage profile visibility and notification preferences' },
  { key: 'contacts', title: 'Emergency contacts', description: 'Manage people you trust' },
  { key: 'sessions', title: 'Active sessions', description: 'Review and end signed-in sessions' },
  { key: 'deletion', title: 'Account deletion', description: 'Request deletion or cancel a pending request' },
] as const;
type Section = typeof sections[number]['key'];
const screens = {
  personal: PersonalSettings, preferences: PreferenceSettings, contacts: ContactSettings,
  sessions: SessionSettings, deletion: DeletionSettings,
};

function Settings({ ownerId }: { ownerId: string }) {
  const [section, select] = useState<Section>();
  const ActiveSection = section ? screens[section] : null;
  return <SettingsLayout title={sections.find(({ key }) => key === section)?.title ?? 'Account settings'}
    back={section ? <AppButton mode="text" onPress={() => select(undefined)}>Back to settings</AppButton>
      : <AuthLink href="/profile">Back to profile</AuthLink>}>
    {ActiveSection ? <ActiveSection ownerId={ownerId} /> : <>
      {sections.map(({ key, title, description }) => <SettingsCard key={key} title={title}>
        <Text>{description}</Text>
        <AppButton mode="outlined" accessibilityLabel={title} onPress={() => select(key)}>Manage</AppButton>
      </SettingsCard>)}
      <AuthLink href="/vehicles">Manage vehicles</AuthLink>
    </>}
  </SettingsLayout>;
}

export default function SettingsRoute() {
  const { state } = useSession();
  return <AccountGate path="/settings">
    {state.kind === 'signedIn' && <Settings key={state.owner.id} ownerId={state.owner.id} />}
  </AccountGate>;
}
