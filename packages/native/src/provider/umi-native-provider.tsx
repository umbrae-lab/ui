import { createContext, useContext, useMemo, type ReactNode } from 'react'
import { StyleSheet, useColorScheme } from 'react-native'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { useReducedMotion } from 'react-native-reanimated'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import {
  getThemeColors,
  type ColorScheme,
  type ThemeColorKey,
  type UmiThemeColors,
} from '../theme/tokens'
import { PortalHost, PortalProvider } from '../primitives/portal'

export type AnimationConfig = 'enabled' | 'disabled'

export interface UmiNativeContextValue {
  colorScheme: ColorScheme
  colors: UmiThemeColors
  isDark: boolean
  animationsEnabled: boolean
}

const UmiNativeContext = createContext<UmiNativeContextValue | null>(null)

export interface UmiNativeProviderProps {
  children: ReactNode
  /** 强制指定浅色或深色；省略时跟随系统外观。 */
  colorScheme?: ColorScheme
  /** 自定义覆盖部分语义色令牌。 */
  themeOverrides?: Partial<UmiThemeColors>
  /** 关闭全局交互动画；同时尊重系统的「减少动态效果」。 */
  animation?: AnimationConfig
  /** 是否自动挂载根部 PortalHost，默认开启。 */
  portalHost?: boolean
  /** 宿主已挂载 SafeAreaProvider 时可设为 false 避免重复嵌套。 */
  safeArea?: boolean
  /** 宿主已挂载 GestureHandlerRootView 时可设为 false。 */
  gestureRoot?: boolean
}

export function UmiNativeProvider({
  children,
  colorScheme: colorSchemeProp,
  themeOverrides,
  animation = 'enabled',
  portalHost = true,
  safeArea = true,
  gestureRoot = true,
}: UmiNativeProviderProps) {
  const systemScheme = useColorScheme()
  const reducedMotion = useReducedMotion()
  const colorScheme: ColorScheme = colorSchemeProp ?? (systemScheme === 'dark' ? 'dark' : 'light')

  const value = useMemo<UmiNativeContextValue>(() => {
    const baseColors = getThemeColors(colorScheme)
    const colors = themeOverrides ? { ...baseColors, ...themeOverrides } : baseColors
    return {
      colorScheme,
      colors,
      isDark: colorScheme === 'dark',
      animationsEnabled: animation !== 'disabled' && !reducedMotion,
    }
  }, [colorScheme, themeOverrides, animation, reducedMotion])

  let content: ReactNode = (
    <PortalProvider>
      {children}
      {portalHost ? <PortalHost /> : null}
    </PortalProvider>
  )

  if (safeArea) {
    content = <SafeAreaProvider>{content}</SafeAreaProvider>
  }

  if (gestureRoot) {
    content = <GestureHandlerRootView style={styles.root}>{content}</GestureHandlerRootView>
  }

  return <UmiNativeContext.Provider value={value}>{content}</UmiNativeContext.Provider>
}

export function useUmiTheme(): UmiNativeContextValue {
  const context = useContext(UmiNativeContext)
  const systemScheme = useColorScheme()
  const reducedMotion = useReducedMotion()

  return useMemo(() => {
    if (context) return context
    const colorScheme: ColorScheme = systemScheme === 'dark' ? 'dark' : 'light'
    return {
      colorScheme,
      colors: getThemeColors(colorScheme),
      isDark: colorScheme === 'dark',
      animationsEnabled: !reducedMotion,
    }
  }, [context, systemScheme, reducedMotion])
}

export function useThemeColor<K extends ThemeColorKey>(key: K): string {
  const { colors } = useUmiTheme()
  return colors[key]
}

export function useAnimationEnabled(localDisabled?: boolean): boolean {
  const { animationsEnabled } = useUmiTheme()
  return animationsEnabled && !localDisabled
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
})
