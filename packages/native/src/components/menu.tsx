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
import { CheckIcon } from '../primitives/icons'
import { Portal } from '../primitives/portal'
import {
  type Alignment,
  type LayoutPosition,
  type Placement,
  useRelativePosition,
} from '../primitives/positioning'
import { PressableFeedback } from '../primitives/pressable-feedback'
import { useAnimationEnabled, useUmiTheme } from '../provider/umi-native-provider'
import { springConfigs } from '../theme/tokens'

interface MenuContextValue {
  open: boolean
  setOpen: (next: boolean) => void
  triggerRef: RefObject<ViewHandle | null>
  triggerPosition: LayoutPosition | null
  measureTrigger: (onMeasured?: () => void) => void
}

const MenuContext = createContext<MenuContextValue | null>(null)

function useMenuContext(component: string): MenuContextValue {
  const ctx = useContext(MenuContext)
  if (!ctx) {
    throw new Error(`${component} must be used within a Menu`)
  }
  return ctx
}

export interface MenuProps {
  /** 受控打开状态。 */
  open?: boolean
  /** 非受控初始状态。 */
  defaultOpen?: boolean
  /** 状态变化回调。 */
  onOpenChange?: (open: boolean) => void
  children?: ReactNode
}

export function Menu({ open: openProp, defaultOpen = false, onOpenChange, children }: MenuProps) {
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

  const value = useMemo<MenuContextValue>(
    () => ({ open, setOpen, triggerRef, triggerPosition, measureTrigger }),
    [open, setOpen, triggerPosition, measureTrigger],
  )

  return <MenuContext.Provider value={value}>{children}</MenuContext.Provider>
}

export interface MenuTriggerProps extends Omit<PressableProps, 'children'> {
  children?: ReactNode
}

export function MenuTrigger({ children, disabled, onPress, ...props }: MenuTriggerProps) {
  const { open, setOpen, triggerRef, measureTrigger } = useMenuContext('MenuTrigger')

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

export interface MenuContentProps extends ViewProps {
  /** 相对触发器的优先弹出方向，默认 `'bottom'`。 */
  placement?: Placement
  /** 沿主轴的对齐方式，默认 `'start'`。 */
  align?: Alignment
  /** 与触发器的间距（px），默认 `6`。 */
  offset?: number
  /** 对齐方向的额外偏移量（px），默认 `0`。 */
  alignOffset?: number
  /** 超出屏幕时自动翻转与避障，默认 `true`。 */
  avoidCollisions?: boolean
  /** 点击外部或按硬件返回键关闭，默认 `true`。 */
  dismissible?: boolean
  /** 单独关闭菜单弹出动画。 */
  disableAnimation?: boolean
  children?: ReactNode
}

const EXIT_DURATION = 135

export function MenuContent({
  placement = 'bottom',
  align = 'start',
  offset = 6,
  alignOffset = 0,
  avoidCollisions = true,
  dismissible = true,
  disableAnimation = false,
  className,
  style,
  onLayout,
  children,
  ...props
}: MenuContentProps) {
  const menuContext = useMenuContext('MenuContent')
  const { open, setOpen, triggerPosition } = menuContext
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
      <MenuContext.Provider value={menuContext}>
        <View
          pointerEvents={open ? 'box-none' : 'none'}
          style={[StyleSheet.absoluteFillObject, styles.overlay]}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="关闭菜单"
            style={StyleSheet.absoluteFillObject}
            onPress={() => {
              if (dismissible) {
                setOpen(false)
              }
            }}
          />
          <Animated.View
            accessibilityRole="menu"
            onLayout={handleLayout}
            className={cn(
              'min-w-48 max-w-xs rounded-2xl border border-border bg-popover p-1.5',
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
      </MenuContext.Provider>
    </Portal>
  )
}

export interface MenuItemProps extends Omit<PressableProps, 'children'> {
  children?: ReactNode
  /** 危险操作样式（如删除）。 */
  destructive?: boolean
  /** 选中状态，勾选时渲染 `CheckIcon`。 */
  selected?: boolean
  /** 左侧图标或前置元素。 */
  startContent?: ReactNode
  /** 右侧快捷键、徽章或后置元素。 */
  endContent?: ReactNode
  /** 菜单项辅助描述。 */
  description?: ReactNode
  /** 点击后是否自动关闭菜单，默认 `true`。 */
  closeOnSelect?: boolean
  /** 标题文本的额外 className。 */
  labelClassName?: string
  /** 描述文本的额外 className。 */
  descriptionClassName?: string
}

export function MenuItem({
  children,
  disabled,
  destructive = false,
  selected = false,
  startContent,
  endContent,
  description,
  closeOnSelect = true,
  labelClassName,
  descriptionClassName,
  className,
  onPress,
  ...props
}: MenuItemProps) {
  const { setOpen } = useMenuContext('MenuItem')
  const { colors } = useUmiTheme()

  const handlePress = (event: GestureResponderEvent) => {
    if (disabled) return
    onPress?.(event)
    if (closeOnSelect) {
      setOpen(false)
    }
  }

  const textColor = destructive ? colors.destructive : colors.popoverForeground

  return (
    <PressableFeedback
      feedback="highlight"
      highlightColor={destructive ? colors.destructive : colors.foreground}
      highlightOpacity={0.07}
      disabled={disabled}
      onPress={handlePress}
      accessibilityRole="menuitem"
      accessibilityState={{ disabled: Boolean(disabled), selected }}
      className={cn(
        'flex-row items-center gap-2.5 rounded-xl px-3 py-2.5',
        disabled && 'opacity-45',
        className,
      )}
      {...props}
    >
      {startContent !== undefined ? <View className="shrink-0">{startContent}</View> : null}
      <View className="min-w-0 flex-1">
        {typeof children === 'string' || typeof children === 'number' ? (
          <Text
            numberOfLines={1}
            className={cn(
              'text-sm font-medium leading-5',
              destructive ? 'text-destructive' : 'text-popover-foreground',
              labelClassName,
            )}
            style={{ color: textColor }}
          >
            {children}
          </Text>
        ) : (
          children
        )}
        {description !== undefined ? (
          typeof description === 'string' || typeof description === 'number' ? (
            <Text
              numberOfLines={2}
              className={cn('mt-0.5 text-xs leading-4 text-muted-foreground', descriptionClassName)}
              style={{ color: colors.mutedForeground }}
            >
              {description}
            </Text>
          ) : (
            description
          )
        ) : null}
      </View>
      {selected ? (
        <View className="shrink-0">
          <CheckIcon size={15} color={destructive ? colors.destructive : colors.primary} />
        </View>
      ) : null}
      {endContent !== undefined ? <View className="shrink-0">{endContent}</View> : null}
    </PressableFeedback>
  )
}

export function MenuSeparator({ className, style, ...props }: ViewProps) {
  const { colors } = useUmiTheme()
  return (
    <View
      className={cn('my-1 h-px bg-separator', className)}
      style={[{ backgroundColor: colors.separator }, style]}
      {...props}
    />
  )
}

export function MenuLabel({ className, style, ...props }: TextProps) {
  const { colors } = useUmiTheme()
  return (
    <Text
      className={cn('px-3 py-1.5 text-xs font-medium text-muted-foreground', className)}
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
