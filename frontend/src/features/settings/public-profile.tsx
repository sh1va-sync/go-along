import { useQuery } from '@tanstack/react-query';
import { Text } from 'react-native-paper';
import { AuthLink } from '@/src/features/auth/auth-layout';
import { StatePanel } from '@/src/components/ui';
import { accountApi } from '@/src/services/api/account';
import { ApiError } from '@/src/services/api/auth-errors';
import { displayDate, ProfileAvatar, QueryFeedback, SettingsCard, SettingsLayout } from './settings-ui';

export function PublicProfileScreen({ id }: { id: string }) {
  const profile = useQuery({
    queryKey: ['public-profile', id],
    queryFn: () => accountApi.publicProfile(id),
    gcTime: 0, staleTime: 0, refetchOnMount: 'always', retry: false,
  });
  const data = profile.data;
  const photo = useQuery({
    queryKey: ['public-profile', id, 'photo'],
    queryFn: () => accountApi.publicPhoto(id),
    enabled: !profile.isError && !profile.isFetching && Boolean(data?.photoUrl),
    gcTime: 0, staleTime: 0, retry: false,
  });
  return <SettingsLayout title="Public profile" back={<AuthLink href="/explore">Back to Explore</AuthLink>}>
    {profile.isError && profile.error instanceof ApiError && profile.error.status === 404
      ? <StatePanel title="Profile unavailable" message="This profile may be private or unavailable." />
      : profile.isFetching || !data || profile.isError
        ? <QueryFeedback pending={profile.isPending || profile.isFetching}
          message="Check your connection and try again." retry={() => void profile.refetch()} />
        : <SettingsCard>
          <ProfileAvatar name={data.displayName} uri={data.photoUrl && !photo.isError && !photo.isFetching ? photo.data : undefined} />
          <Text variant="headlineSmall" accessibilityRole="header">{data.displayName}</Text>
          {data.emailVerified && <Text>Email verified</Text>}
          <Text>Member since {displayDate(data.memberSince)}</Text>
          {data.biography && <Text variant="bodyLarge">{data.biography}</Text>}
          {data.photoUrl && photo.isError && <QueryFeedback pending={false}
            message="Photo unavailable." retry={() => void photo.refetch()} />}
        </SettingsCard>}
  </SettingsLayout>;
}
