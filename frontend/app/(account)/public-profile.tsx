import { useLocalSearchParams } from 'expo-router';
import { z } from 'zod';
import { AuthLink } from '@/src/features/auth/auth-layout';
import { StatePanel } from '@/src/components/ui';
import { PublicProfileScreen } from '@/src/features/settings/public-profile';
import { SettingsLayout } from '@/src/features/settings/settings-ui';

export default function PublicProfileRoute() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const parsed = z.uuid().safeParse(id);
  return parsed.success ? <PublicProfileScreen key={parsed.data} id={parsed.data} />
    : <SettingsLayout title="Public profile" back={<AuthLink href="/explore">Back to Explore</AuthLink>}>
      <StatePanel title="Profile unavailable" message="Open a valid public profile link." />
    </SettingsLayout>;
}
