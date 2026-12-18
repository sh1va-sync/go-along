import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Controller, useForm } from 'react-hook-form';
import { View } from 'react-native';
import { HelperText, Text } from 'react-native-paper';
import { z } from 'zod';
import { AppButton, AppTextField } from '@/src/components/ui';
import { AuthLink } from '@/src/features/auth/auth-layout';
import { useSession } from '@/src/features/auth/session-provider';
import { accountApi } from '@/src/services/api/account';
import type { PrivateProfile } from '@/src/services/api/account';
import { pickPhoto } from '@/src/services/storage/photo-picker';
import { authError } from '@/src/services/api/auth-errors';
import { spacing } from '@/src/theme/tokens';
import { ProfileAvatar, QueryFeedback, SettingsCard, useSettingsAction } from './settings-ui';

const line = /^[^\p{Cc}\p{Cf}]+$/u;
const optionalLine = (max: number) => z.string().trim().max(max).refine((v) => !v || line.test(v), 'Use a single line');
const personalSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter your full name').max(100).regex(line),
  displayName: optionalLine(50),
  phone: z.string().trim().refine((v) => !v || /^\+[1-9]\d{6,14}$/.test(v), 'Use an international number starting with +'),
  biography: z.string().trim().max(500).refine((v) => !v.includes('\0'), 'Enter a valid biography'),
  homeCity: optionalLine(100),
  preferredLanguage: z.string().trim().refine((v) => !v || /^[a-zA-Z]{2,3}(?:-[A-Za-z0-9]{2,8}){0,3}$/.test(v), 'Enter a language code such as en-IN'),
});
type PersonalValues = z.infer<typeof personalSchema>;
const fields = [
  { name: 'fullName', label: 'Full name', max: 100 },
  { name: 'displayName', label: 'Public display name', max: 50 },
  { name: 'phone', label: 'Phone with country code', max: 16 },
  { name: 'biography', label: 'About you', max: 500 },
  { name: 'homeCity', label: 'Home city', max: 100 },
  { name: 'preferredLanguage', label: 'Language code (e.g. en-IN)', max: 30 },
] as const;

export function PersonalSettings({ ownerId }: { ownerId: string }) {
  const { authenticated } = useSession();
  const profile = useQuery({
    queryKey: ['account', ownerId, 'profile'],
    queryFn: () => authenticated(accountApi.profile),
  });
  if (!profile.data || profile.isError) return <QueryFeedback pending={profile.isPending}
    message="Try again to load your personal information." retry={() => void profile.refetch()} />;
  return <PersonalEditor profile={profile.data} />;
}

function PersonalEditor({ profile }: { profile: PrivateProfile }) {
  const { authenticated, complete } = useSession();
  const cache = useQueryClient();
  const action = useSettingsAction();
  const { control, handleSubmit } = useForm<PersonalValues>({
    resolver: zodResolver(personalSchema),
    defaultValues: {
      fullName: profile.fullName, displayName: profile.customDisplayName ?? '', phone: profile.phone ?? '',
      biography: profile.biography ?? '', homeCity: profile.homeCity ?? '', preferredLanguage: profile.preferredLanguage ?? '',
    },
  });
  const photo = useQuery({
    queryKey: ['account', profile.id, 'photo'],
    queryFn: () => authenticated(accountApi.photo),
    enabled: Boolean(profile.photoUrl), gcTime: 0, retry: false,
  });

  async function refreshProfile() {
    await Promise.all([
      cache.invalidateQueries({ queryKey: ['account', profile.id, 'profile'] }),
      cache.invalidateQueries({ queryKey: ['account', profile.id, 'photo'] }),
      cache.invalidateQueries({ queryKey: ['public-profile', profile.id] }),
    ]);
  }
  const submit = handleSubmit(async (values) => {
    await action.run(async () => {
      await complete({
        fullName: values.fullName, displayName: values.displayName || null, phone: values.phone || null,
        biography: values.biography || null, homeCity: values.homeCity || null, preferredLanguage: values.preferredLanguage || null,
      });
      await refreshProfile();
    }, 'Check the profile details and try again.', 'Profile updated.');
  });
  async function changePhoto() {
    await action.run(async () => {
      const form = await pickPhoto();
      if (!form) return;
      await authenticated((token) => accountApi.uploadPhoto(token, form));
      await refreshProfile();
    }, 'Choose a valid JPEG, PNG, or WebP photo up to 5 MiB.', undefined,
    (error) => error instanceof Error && error.message.startsWith('Choose a') ? error.message :
      authError(error, 'Check photo permissions and choose a supported photo up to 5 MiB.'));
  }

  return <>
    <SettingsCard title="Profile photo">
      <ProfileAvatar name={profile.displayName} uri={profile.photoUrl && !photo.isError ? photo.data : undefined} />
      {profile.photoUrl && photo.isError && <AppButton mode="text" onPress={() => void photo.refetch()}>Retry photo</AppButton>}
      <AppButton disabled={action.busy} mode="outlined" onPress={() => void changePhoto()}>
        {profile.photoUrl ? 'Replace photo' : 'Choose photo'}
      </AppButton>
      {profile.photoUrl && <AppButton disabled={action.busy} mode="text" onPress={() => void action.run(async () => {
        await authenticated(accountApi.removePhoto);
        await refreshProfile();
      }, 'Try removing your photo again.', 'Photo removed.')}>Remove photo</AppButton>}
    </SettingsCard>
    <SettingsCard title="Personal information">
      <Text>Email address</Text><Text variant="titleMedium">{profile.email}</Text>
      <Text>{profile.emailVerified ? 'Email verified' : 'Verification pending'}</Text>
      {!profile.emailVerified && <AuthLink href="/verify-email">Verify email</AuthLink>}
      <Text variant="bodySmall">Your display name, bio and profile photo may be visible publicly depending on your privacy setting.</Text>
      <View style={{ gap: spacing.sm }}>
        {fields.map((field) => <Controller key={field.name} name={field.name} control={control}
          render={({ field: input, fieldState }) => <View>
            <AppTextField ref={input.ref} accessibilityLabel={field.label} label={field.label} value={input.value}
              onBlur={input.onBlur} onChangeText={input.onChange} disabled={action.busy} maxLength={field.max}
              multiline={field.name === 'biography'} keyboardType={field.name === 'phone' ? 'phone-pad' : 'default'}
              autoCapitalize={field.name === 'preferredLanguage' ? 'none' : 'sentences'} error={Boolean(fieldState.error)} />
            {fieldState.error?.message && <HelperText type="error" accessibilityRole="alert">{fieldState.error.message}</HelperText>}
            {field.name === 'displayName' && <HelperText type="info">Leave blank to use your first name.</HelperText>}
          </View>} />)}
        <AppButton disabled={action.busy} onPress={() => void submit()}>Save personal details</AppButton>
      </View>
    </SettingsCard>
    {action.feedback}
  </>;
}
