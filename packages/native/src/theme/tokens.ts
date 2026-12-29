/**
 * Umi UI 冰月青蓝（Glacier Cerulean）设计令牌 · React Native 语义色表。
 * 与 packages/ui/src/styles/globals.css 保持一一对应，供 Reanimated / SVG / 原生控件直接读取。
 */
export const brandScale = {
  50: '#f1f8fb',
  100: '#dfeff7',
  200: '#bfdfee',
  300: '#91c7e1',
  400: '#5ba8cf',
  500: '#358ab6',
  600: '#276e95',
  700: '#215878',
  800: '#1c465f',
  900: '#173649',
  950: '#0f222e',
} as const

export interface UmiThemeColors {
  background: string
  foreground: string
  surface: string
  surfaceForeground: string
  surfaceSecondary: string
  surfaceTertiary: string
  card: string
  cardForeground: string
  popover: string
  popoverForeground: string
  secondary: string
  secondaryForeground: string
  muted: string
  mutedForeground: string
  accent: string
  accentForeground: string
  border: string
  separator: string
  input: string
  primary: string
  primaryForeground: string
  primarySoft: string
  primarySoftForeground: string
  primaryBorder: string
  ring: string
  destructive: string
  destructiveForeground: string
  destructiveSoft: string
  destructiveSoftForeground: string
  destructiveBorder: string
  success: string
  successForeground: string
  successSoft: string
  successSoftForeground: string
  successBorder: string
  warning: string
  warningForeground: string
  warningSoft: string
  warningSoftForeground: string
  warningBorder: string
  backdrop: string
}

export const lightThemeColors: UmiThemeColors = {
  background: '#ffffff',
  foreground: '#0a0a0a',
  surface: '#ffffff',
  surfaceForeground: '#0a0a0a',
  surfaceSecondary: '#f9f9f9',
  surfaceTertiary: '#f2f2f2',
  card: '#ffffff',
  cardForeground: '#0a0a0a',
  popover: '#ffffff',
  popoverForeground: '#0a0a0a',
  secondary: '#f9f9f9',
  secondaryForeground: '#171717',
  muted: '#f9f9f9',
  mutedForeground: '#737373',
  accent: '#f9f9f9',
  accentForeground: '#171717',
  border: '#e5e5e5',
  separator: '#ededed',
  input: '#e5e5e5',
  primary: brandScale[600],
  primaryForeground: '#fcfcfc',
  primarySoft: brandScale[100],
  primarySoftForeground: brandScale[700],
  primaryBorder: brandScale[300],
  ring: brandScale[500],
  destructive: '#d93829',
  destructiveForeground: '#fcfcfc',
  destructiveSoft: '#fdeceb',
  destructiveSoftForeground: '#b42318',
  destructiveBorder: '#f4b5b0',
  success: '#1c8c4d',
  successForeground: '#fcfcfc',
  successSoft: '#e8f6ee',
  successSoftForeground: '#156b3a',
  successBorder: '#a3ddb9',
  warning: '#d99a1e',
  warningForeground: '#261c08',
  warningSoft: '#fdf4e1',
  warningSoftForeground: '#925d08',
  warningBorder: '#f1cf84',
  backdrop: 'rgba(10, 10, 10, 0.42)',
}

export const darkThemeColors: UmiThemeColors = {
  background: '#0a0a0a',
  foreground: '#fafafa',
  surface: '#141414',
  surfaceForeground: '#fafafa',
  surfaceSecondary: '#1c1c1c',
  surfaceTertiary: '#262626',
  card: '#141414',
  cardForeground: '#fafafa',
  popover: '#141414',
  popoverForeground: '#fafafa',
  secondary: '#1c1c1c',
  secondaryForeground: '#fafafa',
  muted: '#1c1c1c',
  mutedForeground: '#a1a1a1',
  accent: '#1c1c1c',
  accentForeground: '#fafafa',
  border: 'rgba(255, 255, 255, 0.10)',
  separator: 'rgba(255, 255, 255, 0.07)',
  input: 'rgba(255, 255, 255, 0.15)',
  primary: brandScale[400],
  primaryForeground: brandScale[950],
  primarySoft: '#162d3b',
  primarySoftForeground: brandScale[300],
  primaryBorder: '#285670',
  ring: brandScale[400],
  destructive: '#e55c4d',
  destructiveForeground: '#1f0b09',
  destructiveSoft: '#351715',
  destructiveSoftForeground: '#f4998f',
  destructiveBorder: '#6e2c26',
  success: '#3eb873',
  successForeground: '#0a1f13',
  successSoft: '#132d1f',
  successSoftForeground: '#7cd8a3',
  successBorder: '#266141',
  warning: '#e9b547',
  warningForeground: '#261c08',
  warningSoft: '#332710',
  warningSoftForeground: '#f3d082',
  warningBorder: '#6d5019',
  backdrop: 'rgba(0, 0, 0, 0.62)',
}

export const radiusTokens = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  full: 9999,
} as const

export const springConfigs = {
  snappy: { damping: 22, stiffness: 360, mass: 0.8 },
  gentle: { damping: 26, stiffness: 240, mass: 0.9 },
  sheet: { damping: 28, stiffness: 300, mass: 0.85 },
} as const

export type ColorScheme = 'light' | 'dark'
export type ThemeColorKey = keyof UmiThemeColors

export function getThemeColors(scheme: ColorScheme): UmiThemeColors {
  return scheme === 'dark' ? darkThemeColors : lightThemeColors
}
