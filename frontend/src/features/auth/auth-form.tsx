import { useRef, useState } from 'react';
import type { ComponentProps, ReactNode } from 'react';
import { View } from 'react-native';
import { HelperText, Text } from 'react-native-paper';
import { z } from 'zod';
import { AppButton, AppTextField } from '@/src/components/ui';
import { authError } from '@/src/services/api/auth-errors';
import { colors, spacing } from '@/src/theme/tokens';

type Input = ComponentProps<typeof AppTextField>;
export interface Field {
  name: string;
  label: string;
  rule: z.ZodType<string>;
  input?: Pick<Input, 'autoComplete' | 'autoCapitalize' | 'keyboardType' | 'secureTextEntry' | 'maxLength'>;
}

export const emailField: Field = {
  name: 'email', label: 'Email', rule: z.email('Enter a valid email address').max(254),
  input: { autoComplete: 'email', autoCapitalize: 'none', keyboardType: 'email-address', maxLength: 254 },
};
export const codeField: Field = {
  name: 'code', label: 'Code from your email',
  rule: z.string().regex(/^[A-Za-z0-9_-]{43}$/, 'Enter the complete code from your email'),
  input: { autoCapitalize: 'none', autoComplete: 'off' },
};
export function passwordField(existing = false): Field {
  return {
    name: 'password', label: existing ? 'Password' : 'New password',
    rule: z.string().min(existing ? 1 : 12, existing ? 'Enter your password' : 'Use at least 12 characters').max(128),
    input: { secureTextEntry: true, autoCapitalize: 'none', autoComplete: existing ? 'current-password' : 'new-password', maxLength: 128 },
  };
}

export function AuthForm({ fields, initial, submitLabel, onSubmit, errorMessage, children }: {
  fields: Field[];
  initial?: Record<string, string>;
  submitLabel: string;
  onSubmit(values: Record<string, string>): Promise<string | void>;
  errorMessage(error: unknown): string;
  children?: ReactNode;
}) {
  const [values, setValues] = useState(initial ?? {});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState<{ text: string; error: boolean }>();
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);

  async function submit() {
    if (lock.current) return;
    const nextErrors: Record<string, string> = {};
    const clean: Record<string, string> = {};
    for (const field of fields) {
      const value = values[field.name] ?? '';
      const result = field.rule.safeParse(field.input?.secureTextEntry ? value : value.trim());
      if (result.success) clean[field.name] = result.data;
      else nextErrors[field.name] = result.error.issues[0]?.message ?? 'Check this field';
    }
    setErrors(nextErrors);
    setNotice(undefined);
    if (Object.keys(nextErrors).length) return;
    lock.current = true;
    setBusy(true);
    try {
      const message = await onSubmit(clean);
      setValues((prior) => Object.fromEntries(Object.entries(prior)
        .filter(([key]) => key !== 'code' && key !== 'password')));
      if (message) setNotice({ text: message, error: false });
    } catch (error) {
      setNotice({ text: authError(error, errorMessage(error)), error: true });
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  return <View style={{ gap: spacing.sm }}>
    {fields.map((field, index) => <View key={field.name}>
      <AppTextField label={field.label} accessibilityLabel={field.label} value={values[field.name] ?? ''}
        {...field.input} disabled={busy} error={Boolean(errors[field.name])}
        onSubmitEditing={index === fields.length - 1 ? () => void submit() : undefined}
        onChangeText={(value) => {
          setValues((prior) => ({ ...prior, [field.name]: value }));
          setErrors((prior) => ({ ...prior, [field.name]: '' }));
        }} />
      {errors[field.name] ? <HelperText type="error" accessibilityRole="alert">{errors[field.name]}</HelperText> : null}
    </View>)}
    {notice && <Text accessibilityLiveRegion="polite" accessibilityRole={notice.error ? 'alert' : undefined}
      style={{ color: notice.error ? colors.error : colors.primary }}>{notice.text}</Text>}
    <AppButton onPress={() => void submit()} disabled={busy} loading={busy}>{submitLabel}</AppButton>
    {children}
  </View>;
}
