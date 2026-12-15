import type { ComponentProps, ReactNode } from 'react';
import { View } from 'react-native';
import { Button, Text, TextInput } from 'react-native-paper';
import { colors, radius, spacing, typography } from '@/src/theme/tokens';

type AppButtonProps = Omit<ComponentProps<typeof Button>, 'mode'> & { mode?: 'contained' | 'outlined' | 'text' };

export function AppButton({ mode = 'contained', contentStyle, ...props }: AppButtonProps) {
  return <Button mode={mode} contentStyle={[{ minHeight: 48 }, contentStyle]} {...props} />;
}

type AppTextFieldProps = ComponentProps<typeof TextInput>;

export function AppTextField(props: AppTextFieldProps) {
  return <TextInput mode="outlined" autoCapitalize="sentences" {...props} />;
}

type StatePanelProps = {
  title: string;
  message: string;
  kind?: 'empty' | 'error' | 'success';
  action?: ReactNode;
};

export function StatePanel({ title, message, kind = 'empty', action }: StatePanelProps) {
  const backgroundColor = kind === 'error' ? colors.errorSoft : kind === 'success' ? colors.primarySoft : colors.surface;
  return (
    <View accessibilityRole={kind === 'error' ? 'alert' : undefined} style={{ backgroundColor, borderColor: colors.border, borderWidth: 1, borderRadius: radius.md, padding: spacing.lg, gap: spacing.sm }}>
      <Text accessibilityRole="header" style={{ ...typography.heading, color: colors.text }}>{title}</Text>
      <Text accessibilityLiveRegion="polite" style={{ ...typography.body, color: colors.muted }}>{message}</Text>
      {action ? <View style={{ alignSelf: 'flex-start', marginTop: spacing.sm }}>{action}</View> : null}
    </View>
  );
}

export function LoadingSkeleton() {
  return (
    <View accessibilityLabel="Loading content" accessibilityRole="progressbar" style={{ backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1, borderRadius: radius.md, padding: spacing.lg, gap: spacing.md }}>
      <View style={{ height: 18, width: '44%', borderRadius: radius.sm, backgroundColor: colors.border }} />
      <View style={{ height: 14, width: '90%', borderRadius: radius.sm, backgroundColor: colors.background }} />
      <View style={{ height: 14, width: '65%', borderRadius: radius.sm, backgroundColor: colors.background }} />
      <Text style={{ color: colors.muted }}>Loading…</Text>
    </View>
  );
}
