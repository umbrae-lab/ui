import {
  createContext,
  type ReactNode,
  type RefObject,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import {
  BackHandler,
  type GestureResponderEvent,
  I18nManager,
  type LayoutChangeEvent,
  type LayoutRectangle,
  Pressable,
  type PressableProps,
  StyleSheet,
  Text,
  type TextProps,
  View,
  type ViewHandle,
  type ViewProps,
} from 'react-native'
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { cn } from '../lib/cn'
import { useControllableState } from '../lib/use-controllable-state'
import { Portal } from '../primitives/portal'
import {
  type Alignment,
  type LayoutPosition,
  type Placement,
  useRelativePosition,
} from '../primitives/positioning'
import { useAnimationEnabled, useUmiTheme } from '../provider/umi-native-provider'
import { springConfigs } from '../theme/tokens'

interface PopoverContextValue {
  open: boolean
  setOpen: (next: boolean) => void
  triggerRef: RefObject<ViewHandle | null>
  triggerPosition: LayoutPosition | null
  measureTrigger: (onMeasured?: () => void) => void
}

const PopoverContext = createContext<PopoverContextValue | null>(null)

function usePopoverContext(component: string): PopoverContextValue {
  const ctx = useContext(PopoverContext)
  if (!ctx) {
    throw new Error(`${component} must be used within a Popover`)
  }
  return ctx
}

export interface PopoverProps {
  /** 受控打开状态。 */
  open?: boolean
  /** 非受控初始状态。 */
  defaultOpen?: boolean
  /** 状态变化回调。 */
  onOpenChange?: (open: boolean) => void
  children?: ReactNode
}

export function Popover({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  children,
}: PopoverProps) {
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  })
  const triggerRef = useRef<ViewHandle | null>(null)
  const [triggerPosition, setTriggerPosition] = useState<LayoutPosition | null>(null)

  const measureTrigger = useCallback((onMeasured?: () => void) => {
    const node = triggerRef.current
    if (node && typeof node.measureInWindow === 'function') {
      node.measureInWindow((x, y, width, height) => {
        setTriggerPosition({ pageX: x, pageY: y, width, height })
        onMeasured?.()
      })
    } else {
      onMeasured?.()
    }
  }, [])

  useEffect(() => {
    if (open) {
      measureTrigger()
    }
  }, [open, measureTrigger])

  const value = useMemo<PopoverContextValue>(
    () => ({ open, setOpen, triggerRef, triggerPosition, measureTrigger }),
    [open, setOpen, triggerPosition, measureTrigger],
  )

  return <PopoverContext.Provider value={value}>{children}</PopoverContext.Provider>
}

export interface PopoverTriggerProps extends Omit<PressableProps, 'children'> {
  children?: ReactNode
}

export function PopoverTrigger({ children, disabled, onPress, ...props }: PopoverTriggerProps) {
  const { open, setOpen, triggerRef, measureTrigger } = usePopoverContext('PopoverTrigger')

  const handlePress = (event: GestureResponderEvent) => {
    onPress?.(event)
    if (disabled) return
    if (open) {
      setOpen(false)
    } else {
      measureTrigger(() => setOpen(true))
    }
  }

  return (
    <Pressable
      ref={triggerRef}
      collapsable={false}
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

export interface PopoverCloseProps extends Omit<PressableProps, 'children'> {
  children?: ReactNode
}

export function PopoverClose({ children, disabled, onPress, ...props }: PopoverCloseProps) {
  const { setOpen } = usePopoverContext('PopoverClose')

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

export interface PopoverContentProps extends ViewProps {
  /** 相对触发器的优先弹出方向，默认 `'bottom'`。 */
  placement?: Placement
  /** 沿主轴的对齐方式，默认 `'center'`。 */
  align?: Alignment
  /** 与触发器的间距（px），默认 `8`。 */
  offset?: number
  /** 对齐方向的额外偏移量（px），默认 `0`。 */
  alignOffset?: number
  /** 超出可视区域时自动翻转与避障，默认 `true`。 */
  avoidCollisions?: boolean
  /** 点击外部区域或按返回键关闭，默认 `true`。 */
  dismissible?: boolean
  /** 单独关闭弹出动画。 */
  disableAnimation?: boolean
  children?: ReactNode
}

const EXIT_DURATION = 135

export function PopoverContent({
  placement = 'bottom',
  align = 'center',
  offset = 8,
  alignOffset = 0,
  avoidCollisions = true,
  dismissible = true,
  disableAnimation = false,
  className,
  style,
  onLayout,
  children,
  ...props
}: PopoverContentProps) {
  const popoverContext = usePopoverContext('PopoverContent')
  const { open, setOpen, triggerPosition } = popoverContext
  const { colors, isDark } = useUmiTheme()
  const animationsEnabled = useAnimationEnabled(disableAnimation)
  const insets = useSafeAreaInsets()

  const [mounted, setMounted] = useState(open)
  const [contentLayout, setContentLayout] = useState<LayoutRectangle | null>(null)
  const progress = useSharedValue(0)

  const safeInsets = useMemo(
    () => ({
      top: insets.top + 8,
      bottom: insets.bottom + 8,
      left: insets.left + 8,
      right: insets.right + 8,
    }),
    [insets.top, insets.bottom, insets.left, insets.right],
  )

  const { style: positionStyle, placement: resolvedPlacement } = useRelativePosition({
    triggerPosition,
    contentLayout,
    placement,
    align,
    offset,
    alignOffset,
    avoidCollisions,
    insets: safeInsets,
    isRTL: I18nManager.isRTL,
  })

  const isPositioned = Boolean(triggerPosition && contentLayout)

  useEffect(() => {
    if (open) {
      setMounted(true)
      if (!isPositioned) return
      progress.value = animationsEnabled ? withSpring(1, springConfigs.snappy) : 1
      return
    }
    if (!mounted) return
    if (!animationsEnabled) {
      progress.value = 0
      setMounted(false)
      return
    }
    progress.value = withTiming(0, {
      duration: EXIT_DURATION,
      easing: Easing.out(Easing.cubic),
    })
    const timer = setTimeout(() => {
      setMounted(false)
    }, EXIT_DURATION + 15)
    return () => {
      clearTimeout(timer)
    }
  }, [open, mounted, isPositioned, animationsEnabled, progress])

  useEffect(() => {
    if (!open || typeof BackHandler?.addEventListener !== 'function') return
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (dismissible) {
        setOpen(false)
      }
      return true
    })
    return () => {
      subscription.remove()
    }
  }, [open, dismissible, setOpen])

  const animatedStyle = useAnimatedStyle(() => {
    const shiftX =
      resolvedPlacement === 'left'
        ? interpolate(progress.value, [0, 1], [6, 0])
        : resolvedPlacement === 'right'
          ? interpolate(progress.value, [0, 1], [-6, 0])
          : 0
    const shiftY =
      resolvedPlacement === 'top'
        ? interpolate(progress.value, [0, 1], [6, 0])
        : resolvedPlacement === 'bottom'
          ? interpolate(progress.value, [0, 1], [-6, 0])
          : 0

    return {
      opacity: progress.value,
      transform: [
        { translateX: shiftX },
        { translateY: shiftY },
        { scale: interpolate(progress.value, [0, 1], [0.95, 1]) },
      ],
    }
  }, [resolvedPlacement])

  const handleLayout = (event: LayoutChangeEvent) => {
    const next = event.nativeEvent.layout
    setContentLayout((prev) => {
      if (
        prev &&
        Math.abs(prev.width - next.width) < 1 &&
        Math.abs(prev.height - next.height) < 1
      ) {
        return prev
      }
      return next
    })
    onLayout?.(event)
  }

  if (!mounted) return null

  return (
    <Portal>
      <PopoverContext.Provider value={popoverContext}>
        <View
          pointerEvents={open ? 'box-none' : 'none'}
          style={[StyleSheet.absoluteFillObject, styles.overlay]}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="关闭浮层"
            style={StyleSheet.absoluteFillObject}
            onPress={() => {
              if (dismissible) {
                setOpen(false)
              }
            }}
          />
          <Animated.View
            onLayout={handleLayout}
            className={cn(
              'min-w-48 max-w-xs rounded-2xl border border-border bg-popover p-4',
              className,
            )}
            style={[
              {
                backgroundColor: colors.popover,
                borderColor: colors.border,
                shadowColor: '#000000',
                shadowOffset: { width: 0, height: 8 },
                shadowOpacity: isDark ? 0.42 : 0.14,
                shadowRadius: 18,
                elevation: 10,
                zIndex: 10,
              },
              animatedStyle,
              positionStyle,
              style,
            ]}
            {...props}
          >
            {children}
          </Animated.View>
        </View>
      </PopoverContext.Provider>
    </Portal>
  )
}

export function PopoverTitle({ className, style, ...props }: TextProps) {
  const { colors } = useUmiTheme()
  return (
    <Text
      className={cn('text-sm font-semibold leading-5 text-popover-foreground', className)}
      style={[{ color: colors.popoverForeground }, style]}
      {...props}
    />
  )
}

export function PopoverDescription({ className, style, ...props }: TextProps) {
  const { colors } = useUmiTheme()
  return (
    <Text
      className={cn('mt-1 text-xs leading-4 text-muted-foreground', className)}
      style={[{ color: colors.mutedForeground }, style]}
      {...props}
    />
  )
}

const styles = StyleSheet.create({
  overlay: {
    zIndex: 60,
  },
})
