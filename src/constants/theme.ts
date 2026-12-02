import { createContext, useContext } from 'react';
import { Platform, useColorScheme } from 'react-native';
import { ThemeMode } from '../models/types';

/**
 * Layer 1: Primitive Design Tokens — Botanical Pastel (Strawberry Garden)
 * Raw palette values — never reference directly in screens/components.
 */
export const Primitives = {
  cream: {
    50: '#FFFFFF',
    100: '#F9F9F2', // Warm botanical cream canvas
    200: '#F2F5EC', // Soft sage-tinted surface
    300: '#E5EEDB', // Gentle leaf-tinted surface
  },
  leaf: {
    100: '#EAF4DF',
    200: '#D3EBB9',
    300: '#A8CC83',
    400: '#85C466',
    500: '#65B54D', // Fresh crisp strawberry-leaf green
    600: '#4B9B3B',
    700: '#39792D',
  },
  moss: {
    950: '#131A1D', // Dark mode serene nocturnal slate-forest background
    900: '#1D252C', // Dark mode card surface
    850: '#25303A', // Dark mode secondary surface
    800: '#2B3844', // Dark mode elevated
    700: '#232F25', // Light mode primary text (deep earthy ink)
    500: '#5D6E5E', // Light mode secondary text
    400: '#879687', // Muted text
    300: '#B5C2CD', // Dark mode secondary text
    100: '#F4F7F4', // Dark mode primary text
  },
  berry: {
    100: '#FFE8EB',
    400: '#F48A95',
    500: '#E86B79',
    600: '#DF5867',
  },
  honey: {
    100: '#FFF4DA',
    400: '#F5C469',
    600: '#D48D22',
  },
  sky: {
    100: '#E6F4FC',
    400: '#78C2EA',
    600: '#428EC2',
  },
  lavender: {
    100: '#F5E8FA',
    400: '#D58AE8',
    600: '#A955C2',
  },
  white: '#FFFFFF',
  black: '#000000',
} as const;

/**
 * Layer 2: Semantic Theme Tokens (Botanical Pastel — Light & Dark)
 */
export const Colors = {
  light: {
    // Surfaces & Backgrounds
    background: Primitives.cream[100],
    surface: Primitives.cream[50],
    surfaceSecondary: Primitives.cream[200],
    surfaceElevated: Primitives.cream[50],
    backgroundElement: Primitives.cream[200],
    backgroundSelected: Primitives.cream[300],

    // Hero Card (Lush Meadow Pastel Gradient)
    heroBackground: '#DCF0C8',
    heroGradientStart: '#CEE9B3',
    heroGradientEnd: '#E7F5D8',
    heroHillBack: '#B8DE95',
    heroHillFront: '#9FCE78',
    heroSurface: 'rgba(255, 255, 255, 0.62)',
    heroText: '#1F2D21',
    heroTextMuted: '#4E6550',
    heroBorder: 'rgba(133, 196, 102, 0.35)',

    // Botanical Backdrop Silhouettes
    backdropHill: '#E6F1D8',
    backdropLeaf: '#BBDCA0',
    backdropSparkle: '#F6CF75',

    // Text
    text: Primitives.moss[700],
    textSecondary: Primitives.moss[500],
    textMuted: Primitives.moss[400],
    textInverse: Primitives.white,

    // Borders & Dividers (Soft, unobtrusive hairlines)
    border: 'rgba(143, 178, 114, 0.18)',
    borderStrong: 'rgba(133, 196, 102, 0.42)',
    divider: '#EEF3E7',

    // Brand / Primary
    primary: Primitives.leaf[500],
    primarySoft: 'rgba(101, 181, 77, 0.12)',
    primaryBorder: 'rgba(101, 181, 77, 0.32)',
    onPrimary: Primitives.white,

    // Semantic Fintech Status
    income: Primitives.leaf[600],
    incomeSoft: 'rgba(75, 155, 59, 0.12)',
    incomeBorder: 'rgba(75, 155, 59, 0.30)',

    expense: Primitives.berry[600],
    expenseSoft: 'rgba(223, 88, 103, 0.11)',
    expenseBorder: 'rgba(223, 88, 103, 0.26)',

    warning: Primitives.honey[600],
    warningSoft: 'rgba(212, 141, 34, 0.12)',
    warningBorder: 'rgba(212, 141, 34, 0.28)',

    info: Primitives.sky[600],
    infoSoft: 'rgba(66, 142, 194, 0.12)',
    infoBorder: 'rgba(66, 142, 194, 0.26)',

    // Quick-action Pastel Tints
    quickGreen: '#55A843',
    quickGreenBg: '#E3F4DC',
    quickBlue: '#4893CC',
    quickBlueBg: '#E3F1FB',
    quickCoral: '#DF6858',
    quickCoralBg: '#FCE8E3',
    quickPurple: '#A65AC2',
    quickPurpleBg: '#F4E5FA',

    // Overlays & Controls
    scrim: 'rgba(25, 35, 26, 0.44)',
    tabBarBg: Primitives.cream[50],
    tabBarInactive: '#8F9B8E',
    switchTrackOff: '#D7E2CC',
  },
  dark: {
    // Surfaces & Backgrounds (Crisp Nocturnal Slate-Forest)
    background: Primitives.moss[950],
    surface: Primitives.moss[900],
    surfaceSecondary: Primitives.moss[850],
    surfaceElevated: Primitives.moss[800],
    backgroundElement: Primitives.moss[850],
    backgroundSelected: '#2A3B36',

    // Hero Card (Deep Sage-Forest Meadow)
    heroBackground: '#2E4535',
    heroGradientStart: '#3D5B45',
    heroGradientEnd: '#273C2E',
    heroHillBack: '#314F39',
    heroHillFront: '#466D4E',
    heroSurface: 'rgba(15, 24, 19, 0.38)',
    heroText: '#F4F8F5',
    heroTextMuted: '#BFD1C2',
    heroBorder: 'rgba(116, 209, 102, 0.24)',

    // Botanical Backdrop Silhouettes
    backdropHill: '#1A2624',
    backdropLeaf: '#2C4235',
    backdropSparkle: '#E9C46A',

    // Text
    text: '#F2F6F8',
    textSecondary: '#A8B6C2',
    textMuted: '#788896',
    textInverse: '#10171A',

    // Borders & Dividers
    border: 'rgba(255, 255, 255, 0.08)',
    borderStrong: 'rgba(116, 209, 102, 0.34)',
    divider: 'rgba(255, 255, 255, 0.06)',

    // Brand / Primary
    primary: '#72D165',
    primarySoft: 'rgba(114, 209, 101, 0.16)',
    primaryBorder: 'rgba(114, 209, 101, 0.38)',
    onPrimary: '#0E1911',

    // Semantic Fintech Status
    income: '#64DF75',
    incomeSoft: 'rgba(100, 223, 117, 0.16)',
    incomeBorder: 'rgba(100, 223, 117, 0.34)',

    expense: '#FF7586',
    expenseSoft: 'rgba(255, 117, 134, 0.16)',
    expenseBorder: 'rgba(255, 117, 134, 0.34)',

    warning: '#FBBF24',
    warningSoft: 'rgba(251, 191, 36, 0.16)',
    warningBorder: 'rgba(251, 191, 36, 0.34)',

    info: '#5BC0F8',
    infoSoft: 'rgba(91, 192, 248, 0.16)',
    infoBorder: 'rgba(91, 192, 248, 0.34)',

    // Quick-action Pastel Tints (Translucent Frosted Glass Glow)
    quickGreen: '#75D468',
    quickGreenBg: 'rgba(117, 212, 104, 0.16)',
    quickBlue: '#69C0F8',
    quickBlueBg: 'rgba(105, 192, 248, 0.16)',
    quickCoral: '#F78E78',
    quickCoralBg: 'rgba(247, 142, 120, 0.16)',
    quickPurple: '#CC8BF2',
    quickPurpleBg: 'rgba(204, 139, 242, 0.16)',

    // Overlays & Controls
    scrim: 'rgba(5, 9, 12, 0.78)',
    tabBarBg: '#192127',
    tabBarInactive: '#7A8996',
    switchTrackOff: '#2F3D48',
  },
} as const;

export type ThemeColors = (typeof Colors)['light'] | (typeof Colors)['dark'];
export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

/**
 * 8-pt Grid Spacing Scale
 */
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 48,
  // Legacy aliases
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

/**
 * Nature UI Minimalist Radius Scale (24–30px for main cards & inputs)
 */
export const Radius = {
  sm: 12,
  md: 16,
  lg: 22,
  xl: 26,
  xxl: 30,
  pill: 9999,
} as const;

/**
 * Typography Hierarchy with Tabular Numerals for Financial Figures
 */
export const Typography = {
  heroAmount: {
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '800' as const,
    letterSpacing: -0.5,
    fontVariant: ['tabular-nums'] as ('tabular-nums')[],
  },
  display: {
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '800' as const,
    letterSpacing: -0.3,
  },
  title: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '700' as const,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600' as const,
  },
  body: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '400' as const,
  },
  bodyMedium: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600' as const,
  },
  caption: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500' as const,
  },
  overline: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '700' as const,
    letterSpacing: 0.6,
  },
  amountLg: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '800' as const,
    fontVariant: ['tabular-nums'] as ('tabular-nums')[],
  },
  amountMd: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '700' as const,
    fontVariant: ['tabular-nums'] as ('tabular-nums')[],
  },
} as const;

/**
 * Minimum Touch Target & HitSlop Standards (44x44pt)
 */
export const TouchTarget = {
  minSize: 44,
  hitSlop: { top: 8, bottom: 8, left: 8, right: 8 },
} as const;

/**
 * Soft Floating Shadows (Botanical Pastel UI)
 */
export const Shadows = {
  card: Platform.select({
    ios: {
      shadowColor: '#2B3E28',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.06,
      shadowRadius: 16,
    },
    android: {
      elevation: 2,
    },
    default: {},
  }),
  hero: Platform.select({
    ios: {
      shadowColor: '#4A7539',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.12,
      shadowRadius: 20,
    },
    android: {
      elevation: 3,
    },
    default: {},
  }),
  tabBar: Platform.select({
    ios: {
      shadowColor: '#1E2D1C',
      shadowOffset: { width: 0, height: -4 },
      shadowOpacity: 0.05,
      shadowRadius: 12,
    },
    android: {
      elevation: 6,
    },
    default: {},
  }),
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;

export const ThemeModeContext = createContext<ThemeMode>('system');

/**
 * Hook to access current theme tokens based on user preference or system Light/Dark mode.
 */
export function useTheme() {
  const scheme = useColorScheme();
  const themeMode = useContext(ThemeModeContext);
  const isDark =
    themeMode === 'dark' || (themeMode === 'system' && scheme === 'dark');
  const colors = isDark ? Colors.dark : Colors.light;
  return {
    colorScheme: isDark ? ('dark' as const) : ('light' as const),
    themeMode,
    isDark,
    colors,
    spacing: Spacing,
    radius: Radius,
    typography: Typography,
    touchTarget: TouchTarget,
    shadows: Shadows,
  };
}
