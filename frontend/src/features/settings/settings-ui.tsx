import type { ReactNode } from 'react';
import { useRef, useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { Text } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppButton, LoadingSkeleton, StatePanel } from '@/src/components/ui';
import { authError } from '@/src/services/api/auth-errors';
import { colors, radius, spacing, typography } from '@/src/theme/tokens';

export function SettingsLayout({ title, back, children }: { title: string; back: ReactNode; children: ReactNode }) {
  return <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{
        alignItems: 'center', paddingHorizontal: spacing.lg, paddingVertical: spacing.xl,
      }}>
        <View style={{ width: '100%', maxWidth: 640, gap: spacing.lg }}>
          <View style={{ alignItems: 'flex-start', gap: spacing.sm }}>
            {back}
            <Text accessibilityRole="header" style={typography.display}>{title}</Text>
          </View>
          {children}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  </SafeAreaView>;
}

export function SettingsCard({ title, children }: { title?: string; children: ReactNode }) {
  return <View style={{
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
    borderRadius: radius.lg, padding: spacing.md, gap: spacing.md,
  }}>
    {title && <Text accessibilityRole="header" style={typography.heading}>{title}</Text>}
    {children}
  </View>;
}

export function QueryFeedback({ pending, retry, message }: { pending: boolean; retry(): void; message: string }) {
  return pending ? <LoadingSkeleton /> : <StatePanel kind="error" title="Could not load" message={message}
    action={<AppButton mode="outlined" onPress={retry}>Try again</AppButton>} />;
}

export function useSettingsAction() {
  const lock = useRef(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ text: string; error: boolean }>();
  async function run<T>(work: () => Promise<T>, fallback: string, success?: string,
    describeError?: (error: unknown) => string): Promise<T | undefined> {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setNotice(undefined);
    try {
      const result = await work();
      if (success) setNotice({ text: success, error: false });
      return result;
    } catch (error) {
      setNotice({ text: describeError ? describeError(error) : authError(error, fallback), error: true });
    } finally {
      setBusy(false);
      lock.current = false;
    }
  }
  return {
    busy, run,
    feedback: notice && <StatePanel kind={notice.error ? 'error' : 'success'}
      title={notice.error ? 'Could not complete action' : 'Saved'} message={notice.text} />,
  };
}

export function ProfileAvatar({ uri, name }: { uri?: string; name: string }) {
  const initial = name.trim().slice(0, 1).toUpperCase() || '?';
  return uri ? <Image accessibilityRole="image" accessibilityLabel={name + ' profile photo'}
    source={{ uri }} style={{ width: 96, height: 96, borderRadius: 48 }} />
    : <View style={{ width: 96, height: 96, borderRadius: 48, backgroundColor: colors.primarySoft,
      alignItems: 'center', justifyContent: 'center' }}><Text style={typography.display}>{initial}</Text></View>;
}

export const displayDate = (value: string) => new Date(value).toLocaleDateString();
export const displayTime = (value: string) => new Date(value).toLocaleString();
