import { useQuery } from '@tanstack/react-query';
import { Link } from 'expo-router';
import { Pressable, View, useWindowDimensions } from 'react-native';
import { Text } from 'react-native-paper';
import { Screen } from '@/src/components/screen';
import { AppButton, LoadingSkeleton, StatePanel } from '@/src/components/ui';
import { fetchReadiness } from '@/src/services/api/client';
import { colors, radius, spacing, typography } from '@/src/theme/tokens';

export default function Explore() {
  const readiness = useQuery({ queryKey: ['health', 'ready'], queryFn: fetchReadiness, retry: false });
  const { width } = useWindowDimensions();
  const wide = width >= 1100;

  return <Screen eyebrow="Move together" title="Find your way together" description="goAlong connects people travelling in the same direction. Ride search is being built; you can check the service connection below.">
    <View style={{ flexDirection: wide ? 'row' : 'column', gap: spacing.lg }}>
      <View style={{ flex: wide ? 1.2 : undefined, minHeight: 220, backgroundColor: colors.primary, borderRadius: radius.lg, padding: spacing.xl, justifyContent: 'space-between', gap: spacing.xl }}>
        <View style={{ gap: spacing.md }}>
          <Text style={{ ...typography.label, color: colors.primarySoft, textTransform: 'uppercase', letterSpacing: 1 }}>Shared journeys</Text>
          <Text accessibilityRole="header" style={{ fontSize: 28, lineHeight: 34, fontWeight: '700', color: colors.surface, maxWidth: 360 }}>A better commute starts together.</Text>
          <Text style={{ ...typography.body, color: colors.primarySoft, maxWidth: 440 }}>Explore rides, plan your own journey, and stay connected with fellow travellers as these features become available.</Text>
        </View>
        <Link href="/publish" asChild>
          <Pressable accessibilityRole="button" accessibilityLabel="Preview Publish ride" style={{ alignSelf: 'flex-start', minHeight: 48, justifyContent: 'center', borderRadius: radius.pill, backgroundColor: colors.surface, paddingHorizontal: spacing.lg }}>
            <Text style={{ ...typography.label, color: colors.primary }}>Preview Publish ride</Text>
          </Pressable>
        </Link>
      </View>
      <View style={{ flex: 1, gap: spacing.md }}>
        <Text accessibilityRole="header" style={{ ...typography.heading, color: colors.text }}>Service connection</Text>
        {readiness.isPending ? <LoadingSkeleton /> : readiness.isError ? (
          <StatePanel kind="error" title="Backend unavailable" message={`The app could not check the service. ${readiness.error.message}`} action={<AppButton mode="outlined" onPress={() => void readiness.refetch()} accessibilityLabel="Retry backend readiness check">Retry check</AppButton>} />
        ) : (
          <StatePanel kind="success" title="Service is ready" message="The backend and PostGIS responded successfully. Ride search is not available yet." action={<AppButton mode="outlined" onPress={() => void readiness.refetch()} accessibilityLabel="Check backend readiness again">Check again</AppButton>} />
        )}
      </View>
    </View>
    <StatePanel title="No rides to show yet" message="Ride discovery will appear here when the ride APIs and search flow are implemented. This screen does not show sample or live rides." />
  </Screen>;
}
