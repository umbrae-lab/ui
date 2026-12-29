import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import {
  BackHandler,
  type GestureResponderEvent,
  type LayoutChangeEvent,
  Pressable,
  type PressableProps,
  StyleSheet,
  Text,
  type TextProps,
  useWindowDimensions,
  View,
  type ViewProps,
} from 'react-native'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { cn } from '../lib/cn'
import { useControllableState } from '../lib/use-controllable-state'
import { Portal } from '../primitives/portal'
import { useAnimationEnabled, useUmiTheme } from '../provider/umi-native-provider'
import { springConfigs } from '../theme/tokens'

interface BottomSheetContextValue {
  open: boolean
  setOpen: (next: boolean) => void
  dismissible: boolean
}

const BottomSheetContext = createContext<BottomSheetContextValue | null>(null)

function useBottomSheetContext(component: string): BottomSheetContextValue {
  const ctx = useContext(BottomSheetContext)
  if (!ctx) {
    throw new Error(`${component} must be used within a BottomSheet`)
  }
  return ctx
}

export interface BottomSheetProps {
  /** 受控打开状态。 */
  open?: boolean
  /** 非受控初始状态。 */
  defaultOpen?: boolean
  /** 状态变化回调。 */
  onOpenChange?: (open: boolean) => void
  /** 是否允许下拉手势、点击遮罩或硬件返回键关闭，默认 `true`。 */
  dismissible?: boolean
  children?: ReactNode
}

export function BottomSheet({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  dismissible = true,
  children,
}: BottomSheetProps) {
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  })

  const value = useMemo<BottomSheetContextValue>(
    () => ({ open, setOpen, dismissible }),
    [open, setOpen, dismissible],
  )

  return <BottomSheetContext.Provider value={value}>{children}</BottomSheetContext.Provider>
}

export interface BottomSheetTriggerProps extends Omit<PressableProps, 'children'> {
  children?: ReactNode
}

export function BottomSheetTrigger({
  children,
  disabled,
  onPress,
  ...props
}: BottomSheetTriggerProps) {
  const { open, setOpen } = useBottomSheetContext('BottomSheetTrigger')

  const handlePress = (event: GestureResponderEvent) => {
    onPress?.(event)
    if (!disabled) {
      setOpen(true)
    }
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ expanded: open, disabled: Boolean(disabled) }}
      disabled={disabled}
      onPress={handlePress}
      {...props}
    >
      {children}
    </Pressable>
  )
}

export interface BottomSheetCloseProps extends Omit<PressableProps, 'children'> {
  children?: ReactNode
}

export function BottomSheetClose({ children, disabled, onPress, ...props }: BottomSheetCloseProps) {
  const { setOpen } = useBottomSheetContext('BottomSheetClose')

  const handlePress = (event: GestureResponderEvent) => {
    onPress?.(event)
    if (!disabled) {
      setOpen(false)
    }
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: Boolean(disabled) }}
      disabled={disabled}
      onPress={handlePress}
      {...props}
    >
      {children}
    </Pressable>
  )
}

export interface BottomSheetContentProps extends ViewProps {
  /** 覆盖根部 `dismissible` 配置。 */
  dismissible?: boolean
  /** 是否展示顶部拖拽指示条，默认 `true`。 */
  showHandle?: boolean
  /** 面板最大高度，默认 `'88%'`。 */
  maxHeight?: number | string
  /** 遮罩层的额外 className。 */
  overlayClassName?: string
  /** 关闭遮罩的无障碍标签。 */
  closeAccessibilityLabel?: string
  /** 单独关闭进出场与手势弹性动画。 */
  disableAnimation?: boolean
  children?: ReactNode
}

const DISMISS_DISTANCE = 90
const DISMISS_VELOCITY = 700
const EXIT_DURATION = 210

export function BottomSheetContent({
  dismissible: dismissibleProp,
  showHandle = true,
  maxHeight = '88%',
  overlayClassName,
  closeAccessibilityLabel = '关闭底部抽屉',
  disableAnimation = false,
  className,
  style,
  onLayout,
  children,
  ...props
}: BottomSheetContentProps) {
  const bottomSheetContext = useBottomSheetContext('BottomSheetContent')
  const { open, setOpen, dismissible: rootDismissible } = bottomSheetContext
  const { colors, isDark } = useUmiTheme()
  const animationsEnabled = useAnimationEnabled(disableAnimation)
  const insets = useSafeAreaInsets()
  const { height: windowHeight } = useWindowDimensions()
  const isDismissible = dismissibleProp ?? rootDismissible

  const sheetHeightRef = useRef(Math.min(windowHeight * 0.6, 480))
  const [mounted, setMounted] = useState(open)
  const translateY = useSharedValue(open ? 0 : Math.max(windowHeight, 480))
  const backdropOpacity = useSharedValue(open ? 1 : 0)

  useEffect(() => {
    if (open) {
      setMounted(true)
      if (animationsEnabled) {
        translateY.value = withSpring(0, springConfigs.sheet)
        backdropOpacity.value = withTiming(1, { duration: 220, easing: Easing.out(Easing.cubic) })
      } else {
        translateY.value = 0
        backdropOpacity.value = 1
      }
      return
    }
    if (!mounted) return
    const offscreenY = Math.max(sheetHeightRef.current + insets.bottom + 32, 360)
    if (!animationsEnabled) {
      translateY.value = offscreenY
      backdropOpacity.value = 0
      setMounted(false)
      return
    }
    translateY.value = withTiming(offscreenY, {
      duration: EXIT_DURATION,
      easing: Easing.out(Easing.cubic),
    })
    backdropOpacity.value = withTiming(0, { duration: EXIT_DURATION - 20 })
    const timer = setTimeout(() => {
      setMounted(false)
    }, EXIT_DURATION + 15)
    return () => {
      clearTimeout(timer)
    }
  }, [open, mounted, animationsEnabled, insets.bottom, translateY, backdropOpacity])

  useEffect(() => {
    if (!open || typeof BackHandler?.addEventListener !== 'function') return
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (isDismissible) {
        setOpen(false)
      }
      return true
    })
    return () => {
      subscription.remove()
    }
  }, [open, isDismissible, setOpen])

  const panGesture = useMemo(
    () =>
      Gesture.Pan()
        .enabled(isDismissible)
        .activeOffsetY(6)
        .runOnJS(true)
        .onUpdate((event) => {
          if (event.translationY >= 0) {
            translateY.value = event.translationY
            const ratio = Math.min(event.translationY / Math.max(sheetHeightRef.current, 280), 1)
            backdropOpacity.value = Math.max(0, 1 - ratio * 0.85)
          } else {
            // 向上拖拽时提供轻微阻尼反馈，避免底部露空。
            translateY.value = event.translationY * 0.14
          }
        })
        .onEnd((event) => {
          if (event.translationY > DISMISS_DISTANCE || event.velocityY > DISMISS_VELOCITY) {
            setOpen(false)
          } else if (animationsEnabled) {
            translateY.value = withSpring(0, springConfigs.sheet)
            backdropOpacity.value = withTiming(1, { duration: 150 })
          } else {
            translateY.value = 0
            backdropOpacity.value = 1
          }
        }),
    [isDismissible, animationsEnabled, setOpen, translateY, backdropOpacity],
  )

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.value,
  }))

  const sheetAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }))

  const handleLayout = (event: LayoutChangeEvent) => {
    const measured = event.nativeEvent.layout.height
    if (measured > 0) {
      sheetHeightRef.current = measured
    }
    onLayout?.(event)
  }

  if (!mounted) return null

  return (
    <Portal>
      <BottomSheetContext.Provider value={bottomSheetContext}>
        <View
          pointerEvents={open ? 'auto' : 'none'}
          style={[
            StyleSheet.absoluteFillObject,
            styles.overlay,
            { paddingTop: Math.max(insets.top + 24, 32) },
          ]}
          className={cn('justify-end', overlayClassName)}
        >
          <Animated.View
            style={[
              StyleSheet.absoluteFillObject,
              { backgroundColor: colors.backdrop },
              backdropStyle,
            ]}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={closeAccessibilityLabel}
              style={StyleSheet.absoluteFillObject}
              onPress={() => {
                if (isDismissible) {
                  setOpen(false)
                }
              }}
            />
          </Animated.View>

          <GestureDetector gesture={panGesture}>
            <Animated.View
              accessible
              accessibilityRole="summary"
              onLayout={handleLayout}
              className={cn('w-full rounded-t-3xl border-t border-border bg-card px-5', className)}
              style={[
                {
                  maxHeight,
                  paddingBottom: Math.max(insets.bottom + 12, 20),
                  backgroundColor: colors.card,
                  borderTopColor: colors.border,
                  shadowColor: '#000000',
                  shadowOffset: { width: 0, height: -8 },
                  shadowOpacity: isDark ? 0.45 : 0.14,
                  shadowRadius: 20,
                  elevation: 16,
                },
                sheetAnimatedStyle,
                style,
              ]}
              {...props}
            >
              {showHandle ? (
                <View className="items-center pb-3 pt-3">
                  <View
                    className="h-1.5 w-10 rounded-full bg-border"
                    style={{ backgroundColor: colors.border }}
                  />
                </View>
              ) : (
                <View className="h-4" />
              )}
              {children}
            </Animated.View>
          </GestureDetector>
        </View>
      </BottomSheetContext.Provider>
    </Portal>
  )
}

export function BottomSheetHeader({ className, ...props }: ViewProps) {
  return <View className={cn('gap-1.5 pb-4', className)} {...props} />
}

export function BottomSheetTitle({ className, style, ...props }: TextProps) {
  const { colors } = useUmiTheme()
  return (
    <Text
      accessibilityRole="header"
      className={cn('text-lg font-semibold leading-6 text-card-foreground', className)}
      style={[{ color: colors.cardForeground }, style]}
      {...props}
    />
  )
}

export function BottomSheetDescription({ className, style, ...props }: TextProps) {
  const { colors } = useUmiTheme()
  return (
    <Text
      className={cn('text-sm leading-5 text-muted-foreground', className)}
      style={[{ color: colors.mutedForeground }, style]}
      {...props}
    />
  )
}

export function BottomSheetFooter({ className, ...props }: ViewProps) {
  return (
    <View className={cn('mt-5 flex-row items-center justify-end gap-2.5', className)} {...props} />
  )
}

const styles = StyleSheet.create({
  overlay: {
    zIndex: 55,
  },
})
