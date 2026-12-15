import { MD3LightTheme } from 'react-native-paper';

export const colors = {
  primary: '#166534',
  primarySoft: '#DCFCE7',
  accent: '#22C55E',
  background: '#F8FAFC',
  surface: '#FFFFFF',
  text: '#0F172A',
  muted: '#475569',
  border: '#CBD5E1',
  error: '#B91C1C',
  errorSoft: '#FEF2F2',
  warning: '#92400E',
  warningSoft: '#FFFBEB',
} as const;

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 } as const;
export const radius = { sm: 10, md: 16, lg: 24, pill: 999 } as const;
export const typography = {
  display: { fontSize: 34, lineHeight: 40, fontWeight: '700' as const },
  title: { fontSize: 24, lineHeight: 30, fontWeight: '700' as const },
  heading: { fontSize: 18, lineHeight: 24, fontWeight: '700' as const },
  body: { fontSize: 16, lineHeight: 24 },
  label: { fontSize: 14, lineHeight: 20, fontWeight: '600' as const },
} as const;
export const elevation = { card: { shadowColor: '#0F172A', shadowOpacity: 0.06, shadowRadius: 16, elevation: 2 } } as const;

export const paperTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: colors.primary,
    onPrimary: colors.surface,
    primaryContainer: colors.primarySoft,
    onPrimaryContainer: colors.text,
    secondary: colors.accent,
    background: colors.background,
    surface: colors.surface,
    onSurface: colors.text,
    onSurfaceVariant: colors.muted,
    outline: colors.border,
    error: colors.error,
  },
};
