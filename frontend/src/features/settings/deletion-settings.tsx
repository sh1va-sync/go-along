import { useQuery, useQueryClient } from '@tanstack/react-query';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { Text, HelperText } from 'react-native-paper';
import { z } from 'zod';
import { AppButton, AppTextField, StatePanel } from '@/src/components/ui';
import { useSession } from '@/src/features/auth/session-provider';
import { accountApi } from '@/src/services/api/account';
import { ApiError, authError } from '@/src/services/api/auth-errors';
import { colors } from '@/src/theme/tokens';
import { displayTime, QueryFeedback, SettingsCard, useSettingsAction } from './settings-ui';

const schema = z.object({ password: z.string().min(1, 'Enter your current password').max(128) });

export function DeletionSettings({ ownerId }: { ownerId: string }) {
  const { authenticated } = useSession();
  const cache = useQueryClient();
  const action = useSettingsAction();
  const key = ['account', ownerId, 'deletion'];
  const query = useQuery({ queryKey: key, queryFn: () => authenticated(accountApi.deletion), staleTime: 0 });
  const { control, handleSubmit, reset } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema), defaultValues: { password: '' },
  });
  const state = query.data;
  if (!state || query.isError) return <QueryFeedback pending={query.isPending}
    message="Try again to load the account deletion request." retry={() => void query.refetch()} />;

  const submit = handleSubmit(async ({ password }) => {
    await action.run(async () => {
      const saved = await authenticated((token) => accountApi.requestDeletion(token, password));
      cache.setQueryData(key, saved);
      reset();
    }, 'Could not submit the deletion request.', 'Deletion request recorded.',
    (error) => error instanceof ApiError && error.status === 403 ? 'The current password is incorrect.' :
      authError(error, 'Could not submit the deletion request. Try again.'));
  });
  return <>
    <Text>Account deletion requires review of ride history and safety records. A request stays pending until the deletion workflow is available. You can continue using your account or cancel the request.</Text>
    {state.status === 'pending' ? <SettingsCard title="Deletion requested">
      {state.requestedAt && <Text>Requested {displayTime(state.requestedAt)}</Text>}
      <StatePanel title="Pending" message="Your request has been saved. Your account remains active." />
      <AppButton disabled={action.busy} mode="outlined" onPress={() => void action.run(async () => {
        cache.setQueryData(key, await authenticated(accountApi.cancelDeletion));
      }, 'Try cancelling the request again.', 'Deletion request cancelled.')}>Cancel deletion request</AppButton>
    </SettingsCard> : <SettingsCard title="Request account deletion">
      {state.status === 'cancelled' && state.cancelledAt && <Text>Previous request cancelled {displayTime(state.cancelledAt)}</Text>}
      <Text>Confirm your current password to submit a deletion request.</Text>
      <Controller name="password" control={control} render={({ field, fieldState }) => <>
        <AppTextField ref={field.ref} label="Current password" accessibilityLabel="Current password" value={field.value}
          onChangeText={field.onChange} onBlur={field.onBlur} secureTextEntry autoCapitalize="none" autoComplete="current-password"
          maxLength={128} disabled={action.busy} error={Boolean(fieldState.error)} />
        {fieldState.error?.message && <HelperText type="error" accessibilityRole="alert">{fieldState.error.message}</HelperText>}
      </>} />
      <AppButton buttonColor={colors.error} disabled={action.busy} onPress={() => void submit()}>Submit deletion request</AppButton>
    </SettingsCard>}
    {action.feedback}
  </>;
}
