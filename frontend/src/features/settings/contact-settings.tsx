import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { View } from 'react-native';
import { HelperText, Text } from 'react-native-paper';
import { z } from 'zod';
import { AppButton, AppTextField, StatePanel } from '@/src/components/ui';
import { useSession } from '@/src/features/auth/session-provider';
import { accountApi } from '@/src/services/api/account';
import type { Contact, ContactInput } from '@/src/services/api/account';
import { colors, spacing } from '@/src/theme/tokens';
import { QueryFeedback, SettingsCard, useSettingsAction } from './settings-ui';

const singleLine = (max: number) => z.string().trim().min(1, 'Enter a value').max(max).regex(/^[^\p{Cc}\p{Cf}]+$/u);
const contactSchema = z.object({
  name: singleLine(100), phone: z.string().trim().regex(/^\+[1-9]\d{6,14}$/, 'Use an international number starting with +'),
  relationship: singleLine(50),
});

export function ContactSettings({ ownerId }: { ownerId: string }) {
  const { authenticated } = useSession();
  const cache = useQueryClient();
  const key = ['account', ownerId, 'contacts'];
  const query = useQuery({ queryKey: key, queryFn: () => authenticated(accountApi.contacts) });
  const [selected, select] = useState<Contact | 'new'>();
  const [confirm, setConfirm] = useState(false);
  const action = useSettingsAction();
  const contacts = query.data;
  if (!contacts || query.isError) return <QueryFeedback pending={query.isPending}
    message="Try again to load your emergency contacts." retry={() => void query.refetch()} />;
  const editing = selected && selected !== 'new' ? selected : undefined;
  function save(values: ContactInput) {
    return action.run(async () => {
      await authenticated((token) => accountApi.saveContact(token, values, editing?.id));
      await cache.invalidateQueries({ queryKey: key });
      select(undefined);
      setConfirm(false);
    }, 'Check the contact details or the three-contact limit.', 'Emergency contact saved.');
  }
  return <>
    <Text>Your emergency contacts are private. You can save up to three.</Text>
    {selected ? <SettingsCard title={editing ? 'Edit contact' : 'Add contact'}>
      <ContactForm key={editing?.id ?? 'new'} initial={editing} busy={action.busy} save={save} />
      <AppButton mode="text" disabled={action.busy} onPress={() => { select(undefined); setConfirm(false); }}>Cancel edit</AppButton>
      {editing && (confirm ? <StatePanel title="Remove contact?" message={editing.name}
        action={<View style={{ gap: spacing.sm }}>
          <AppButton mode="outlined" disabled={action.busy} onPress={() => setConfirm(false)}>Keep contact</AppButton>
          <AppButton buttonColor={colors.error} disabled={action.busy} onPress={() => void action.run(async () => {
            await authenticated((token) => accountApi.removeContact(token, editing.id));
            await cache.invalidateQueries({ queryKey: key });
            select(undefined);
            setConfirm(false);
          }, 'Try removing this contact again.', 'Contact removed.')}>Confirm removal</AppButton>
        </View>} /> : <AppButton mode="text" textColor={colors.error} disabled={action.busy}
          onPress={() => setConfirm(true)}>Remove contact</AppButton>)}
    </SettingsCard> : <>
      {contacts.length < 3 && <AppButton onPress={() => select('new')}>Add contact</AppButton>}
      {!contacts.length && <StatePanel title="No emergency contacts" message="Add a person you trust." />}
      {contacts.map((contact) => <SettingsCard key={contact.id} title={contact.name}>
        <Text>{contact.relationship} · {contact.phone}</Text>
        <AppButton mode="outlined" accessibilityLabel={'Edit ' + contact.name} onPress={() => select(contact)}>Edit contact</AppButton>
      </SettingsCard>)}
    </>}
    {action.feedback}
  </>;
}

function ContactForm({ initial, busy, save }: {
  initial?: Contact; busy: boolean; save(input: ContactInput): Promise<void | undefined>;
}) {
  const { control, handleSubmit } = useForm<ContactInput>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: initial?.name ?? '', phone: initial?.phone ?? '', relationship: initial?.relationship ?? '' },
  });
  const fields = [
    { name: 'name', label: 'Contact name', max: 100 },
    { name: 'phone', label: 'Contact phone with country code', max: 16 },
    { name: 'relationship', label: 'Relationship', max: 50 },
  ] as const;
  return <View style={{ gap: spacing.sm }}>
    {fields.map(({ name, label, max }) => <Controller key={name} control={control} name={name}
      render={({ field, fieldState }) => <View>
        <AppTextField ref={field.ref} label={label} accessibilityLabel={label} value={field.value}
          onChangeText={field.onChange} onBlur={field.onBlur} maxLength={max} disabled={busy}
          keyboardType={name === 'phone' ? 'phone-pad' : 'default'} error={Boolean(fieldState.error)} />
        {fieldState.error?.message && <HelperText type="error" accessibilityRole="alert">{fieldState.error.message}</HelperText>}
      </View>} />)}
    <AppButton disabled={busy} onPress={() => void handleSubmit(save)()}>Save contact</AppButton>
  </View>;
}
