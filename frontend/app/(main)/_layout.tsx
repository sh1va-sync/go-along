import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Link, Slot, usePathname } from 'expo-router';
import { Platform, Pressable, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { destinations } from '@/src/navigation/destinations';
import { AccountGate } from '@/src/features/auth/account-gate';
import { colors, radius, spacing, typography } from '@/src/theme/tokens';

const desktopBreakpoint = 900;

export default function MainLayout() {
  const pathname = usePathname();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const web = Platform.OS === 'web';
  const sideNav = !web && width >= desktopBreakpoint;
  const wideWeb = web && width >= desktopBreakpoint;
  const expandedNav = sideNav || wideWeb;
  const page = pathname === '/' || pathname === '/explore'
    ? <Slot />
    : <AccountGate path={pathname}><Slot /></AccountGate>;

  const navigation = (
    <View accessibilityLabel="Primary navigation" style={{ flexDirection: sideNav ? 'column' : 'row', gap: expandedNav ? spacing.xs : 0, paddingHorizontal: expandedNav ? spacing.md : spacing.xs, paddingVertical: expandedNav ? spacing.md : spacing.xs }}>
      {destinations.map((destination) => {
        const selected = pathname === destination.href || (destination.href === '/explore' && pathname === '/');
        const publish = destination.href === '/publish';
        return (
          <Link key={destination.href} href={destination.href} asChild aria-current={selected ? 'page' : undefined}>
            <Pressable
              accessibilityRole="tab"
              accessibilityLabel={destination.label}
              accessibilityState={{ selected }}
              style={{
                flex: expandedNav ? undefined : 1,
                minWidth: 0,
                minHeight: expandedNav ? 52 : web ? 64 : 72,
                borderRadius: expandedNav ? radius.md : 0,
                flexDirection: expandedNav ? 'row' : 'column',
                alignItems: 'center',
                justifyContent: expandedNav ? 'flex-start' : 'center',
                paddingHorizontal: expandedNav ? spacing.md : 0,
                gap: expandedNav ? spacing.sm : 3,
                backgroundColor: expandedNav ? publish ? colors.primary : selected ? colors.primarySoft : 'transparent' : 'transparent',
              }}
            >
              <View style={{ width: expandedNav ? 28 : publish ? 44 : 32, height: expandedNav ? 28 : publish ? 44 : 32, borderRadius: radius.pill, backgroundColor: !expandedNav && publish ? colors.primary : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
                <MaterialCommunityIcons name={destination.icon} size={expandedNav ? 24 : publish ? 27 : 24} color={publish ? colors.surface : selected ? colors.primary : colors.muted} />
              </View>
              <Text numberOfLines={1} style={{ color: expandedNav && publish ? colors.surface : selected || publish ? colors.primary : colors.muted, fontWeight: selected || publish ? '700' : '500', fontSize: expandedNav ? 15 : 11, textAlign: 'center' }}>
                {destination.label}
              </Text>
            </Pressable>
          </Link>
        );
      })}
    </View>
  );

  if (web) {
    return (
      <View style={{ flex: 1, minHeight: 0, backgroundColor: colors.background }}>
        <View style={{ backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.border, flexDirection: wideWeb ? 'row' : 'column', alignItems: wideWeb ? 'center' : 'stretch', justifyContent: 'space-between' }}>
          <Text accessibilityRole="header" style={{ ...typography.heading, color: colors.primary, paddingHorizontal: spacing.lg, paddingVertical: spacing.md }}>goAlong</Text>
          {navigation}
        </View>
        <View style={{ flex: 1, minHeight: 0 }}>{page}</View>
      </View>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>
      <View style={{ flex: 1, flexDirection: sideNav ? 'row' : 'column' }}>
        {sideNav ? (
          <View style={{ width: 224, borderRightWidth: 1, borderRightColor: colors.border, backgroundColor: colors.surface, paddingTop: spacing.xl }}>
            <Text style={{ ...typography.title, color: colors.primary, paddingHorizontal: spacing.xl, marginBottom: spacing.xl }}>goAlong</Text>
            {navigation}
          </View>
        ) : null}
        <View style={{ flex: 1 }}>{page}</View>
        {!sideNav ? <View style={{ borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: colors.surface, paddingBottom: insets.bottom }}>{navigation}</View> : null}
      </View>
    </SafeAreaView>
  );
}
