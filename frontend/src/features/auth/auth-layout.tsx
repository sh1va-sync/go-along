import { Link } from 'expo-router';
import type { Href } from 'expo-router';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { Text } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppButton } from '@/src/components/ui';
import { colors, radius, spacing, typography } from '@/src/theme/tokens';

export function AuthLink({ href, children }: { href: Href; children: string }) {
  return <Link href={href} asChild><AppButton mode="text" accessibilityRole="link">{children}</AppButton></Link>;
}

export function AuthLayout({ title, description, children }: {
  title: string; description?: string; children: ReactNode;
}) {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{
          flexGrow: 1, justifyContent: 'center', alignItems: 'center', padding: spacing.lg,
        }}>
          <View style={{ width: '100%', maxWidth: 480, gap: spacing.lg }}>
            <Text style={{ ...typography.title, color: colors.primary }}>goAlong</Text>
            <View style={{ gap: spacing.md, backgroundColor: colors.surface, padding: spacing.lg,
              borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg }}>
              <Text accessibilityRole="header" style={{ ...typography.display, color: colors.text }}>{title}</Text>
              {description && <Text style={{ ...typography.body, color: colors.muted }}>{description}</Text>}
              {children}
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export function Welcome() {
  return <AuthLayout title="Share the ride" description="Find people heading your way, or offer a seat on a trip you’re already making.">
    <Link href="/signup" asChild><AppButton accessibilityRole="link">Create an account</AppButton></Link>
    <Link href="/login" asChild><AppButton mode="outlined" accessibilityRole="link">Sign in</AppButton></Link>
    <AuthLink href="/explore">Explore as a guest</AuthLink>
  </AuthLayout>;
}
