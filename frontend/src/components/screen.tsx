import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { Text } from 'react-native-paper';
import { colors, spacing, typography } from '@/src/theme/tokens';

type ScreenProps = { eyebrow?: string; title: string; description: string; children: ReactNode };

export function Screen({ eyebrow, title, description, children }: ScreenProps) {
  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ alignItems: 'center', paddingHorizontal: spacing.lg, paddingVertical: spacing.xl, paddingBottom: spacing.xxl }}>
      <View style={{ width: '100%', maxWidth: 960, gap: spacing.lg }}>
        <View style={{ gap: spacing.sm }}>
          {eyebrow ? <Text style={{ ...typography.label, color: colors.primary, textTransform: 'uppercase', letterSpacing: 1 }}>{eyebrow}</Text> : null}
          <Text accessibilityRole="header" style={{ ...typography.display, color: colors.text }}>{title}</Text>
          <Text style={{ ...typography.body, color: colors.muted, maxWidth: 600 }}>{description}</Text>
        </View>
        {children}
      </View>
    </ScrollView>
  );
}

export function PendingFeature({ title, description }: { title: string; description: string }) {
  return <Screen eyebrow="Coming later" title={title} description={description}>
    <View style={{ backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 16, padding: spacing.lg }}>
      <Text style={{ ...typography.body, color: colors.muted }}>This area is part of the navigation foundation. No account, ride, or message data is available here yet.</Text>
    </View>
  </Screen>;
}
