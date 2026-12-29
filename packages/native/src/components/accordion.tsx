import {
  Children,
  createContext,
  Fragment,
  isValidElement,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import {
  type LayoutChangeEvent,
  type StyleProp,
  StyleSheet,
  Text,
  View,
  type ViewProps,
  type ViewStyle,
} from 'react-native'
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated'
import { cn } from '../lib/cn'
import { useControllableState } from '../lib/use-controllable-state'
import { ChevronDownIcon } from '../primitives/icons'
import { PressableFeedback, type PressableFeedbackProps } from '../primitives/pressable-feedback'
import { useAnimationEnabled, useUmiTheme } from '../provider/umi-native-provider'
import { springConfigs } from '../theme/tokens'

export type AccordionVariant = 'default' | 'surface'

interface AccordionBaseProps extends ViewProps {
  /** 外观变体：default 为简洁分隔线风格，surface 为卡片容器风格。 */
  variant?: AccordionVariant
  /** 关闭展开/收起及箭头旋转动画。 */
  disableAnimation?: boolean
}

export interface AccordionSingleProps extends AccordionBaseProps {
  type?: 'single'
  /** 单选模式下是否允许收起全部项，默认 true。 */
  collapsible?: boolean
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
}

export interface AccordionMultipleProps extends AccordionBaseProps {
  type: 'multiple'
  collapsible?: boolean
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[]) => void
}

export type AccordionProps = AccordionSingleProps | AccordionMultipleProps

interface AccordionContextValue {
  openValues: string[]
  toggleItem: (itemValue: string) => void
  variant: AccordionVariant
  disableAnimation: boolean
}

const AccordionContext = createContext<AccordionContextValue | null>(null)

interface AccordionItemContextValue {
  value: string
  isOpen: boolean
  disabled: boolean
  toggle: () => void
}

const AccordionItemContext = createContext<AccordionItemContextValue | null>(null)

function normalizeToArray(value: string | string[] | undefined): string[] {
  if (value === undefined) return []
  if (Array.isArray(value)) return value
  return value === '' ? [] : [value]
}

export function Accordion({
  type = 'single',
  collapsible = true,
  value,
  defaultValue,
  onValueChange,
  variant = 'default',
  disableAnimation = false,
  className,
  children,
  ...props
}: AccordionProps) {
  const { colors } = useUmiTheme()

  const controlledValue = useMemo(
    () => (value !== undefined ? normalizeToArray(value) : undefined),
    [value],
  )
  const initialDefault = useMemo(() => normalizeToArray(defaultValue), [defaultValue])

  const handleChange = useCallback(
    (next: string[]) => {
      if (!onValueChange) return
      if (type === 'multiple') {
        ;(onValueChange as (v: string[]) => void)(next)
      } else {
        ;(onValueChange as (v: string) => void)(next[0] ?? '')
      }
    },
    [onValueChange, type],
  )

  const [openValues, setOpenValues] = useControllableState<string[]>({
    value: controlledValue,
    defaultValue: initialDefault,
    onChange: handleChange,
  })

  const toggleItem = useCallback(
    (itemValue: string) => {
      setOpenValues((prev) => {
        const isCurrentlyOpen = prev.includes(itemValue)
        if (type === 'multiple') {
          return isCurrentlyOpen ? prev.filter((v) => v !== itemValue) : [...prev, itemValue]
        }
        if (isCurrentlyOpen) {
          return collapsible ? [] : prev
        }
        return [itemValue]
      })
    },
    [collapsible, setOpenValues, type],
  )

  const contextValue = useMemo<AccordionContextValue>(
    () => ({
      openValues,
      toggleItem,
      variant,
      disableAnimation,
    }),
    [openValues, toggleItem, variant, disableAnimation],
  )

  const items = Children.toArray(children)

  return (
    <AccordionContext.Provider value={contextValue}>
      <View
        className={cn(
          variant === 'surface' && 'rounded-2xl border border-border bg-card overflow-hidden',
          className,
        )}
        {...props}
      >
        {items.map((child, idx) => {
          const key =
            isValidElement(child) && child.key !== null ? String(child.key) : String(child)
          return (
            <Fragment key={key}>
              {idx > 0 ? (
                <View
                  className={cn('bg-separator', variant === 'surface' && 'mx-4')}
                  style={[styles.divider, { backgroundColor: colors.separator }]}
                />
              ) : null}
              {child}
            </Fragment>
          )
        })}
      </View>
    </AccordionContext.Provider>
  )
}

export interface AccordionItemProps extends ViewProps {
  /** 当前手风琴项唯一标识。 */
  value: string
  disabled?: boolean
}

export function AccordionItem({
  value,
  disabled = false,
  className,
  children,
  ...props
}: AccordionItemProps) {
  const accordion = useContext(AccordionContext)
  if (!accordion) {
    throw new Error('AccordionItem must be used within an Accordion')
  }

  const isOpen = accordion.openValues.includes(value)
  const toggle = useCallback(() => {
    if (!disabled) {
      accordion.toggleItem(value)
    }
  }, [accordion, disabled, value])

  const itemContext = useMemo<AccordionItemContextValue>(
    () => ({
      value,
      isOpen,
      disabled,
      toggle,
    }),
    [value, isOpen, disabled, toggle],
  )

  return (
    <AccordionItemContext.Provider value={itemContext}>
      <View className={cn('overflow-hidden', disabled && 'opacity-50', className)} {...props}>
        {children}
      </View>
    </AccordionItemContext.Provider>
  )
}

export interface AccordionTriggerProps
  extends Omit<PressableFeedbackProps, 'children' | 'onPress'> {
  children?: ReactNode
  /** 隐藏默认右侧展开箭头。 */
  hideIcon?: boolean
  /** 自定义右侧指示器。 */
  icon?: ReactNode
  onPress?: PressableFeedbackProps['onPress']
}

export function AccordionTrigger({
  children,
  hideIcon = false,
  icon,
  className,
  disabled: disabledProp,
  onPress,
  ...props
}: AccordionTriggerProps) {
  const accordion = useContext(AccordionContext)
  const item = useContext(AccordionItemContext)
  if (!accordion || !item) {
    throw new Error('AccordionTrigger must be used within an AccordionItem')
  }

  const { colors, isDark } = useUmiTheme()
  const animationsEnabled = useAnimationEnabled(accordion.disableAnimation)
  const disabled = Boolean(disabledProp || item.disabled)

  const rotation = useSharedValue(item.isOpen ? 1 : 0)

  useEffect(() => {
    const target = item.isOpen ? 1 : 0
    rotation.value = animationsEnabled ? withSpring(target, springConfigs.snappy) : target
  }, [item.isOpen, animationsEnabled, rotation])

  const chevronStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value * 180}deg` }],
  }))

  const isSurface = accordion.variant === 'surface'
  const isPrimitiveChild = typeof children === 'string' || typeof children === 'number'

  return (
    <PressableFeedback
      feedback="highlight"
      highlightColor={colors.foreground}
      highlightOpacity={isDark ? 0.06 : 0.04}
      disableAnimation={accordion.disableAnimation}
      disabled={disabled}
      onPress={(event) => {
        item.toggle()
        onPress?.(event)
      }}
      accessibilityRole="button"
      accessibilityState={{ expanded: item.isOpen, disabled }}
      className={cn(
        'min-h-[50px] flex-row items-center justify-between gap-3 py-3.5',
        isSurface ? 'px-4' : 'px-1',
        className,
      )}
      {...props}
    >
      {isPrimitiveChild ? (
        <Text className="min-w-0 flex-1 text-[15px] font-medium leading-snug text-foreground">
          {children}
        </Text>
      ) : (
        <View className="min-w-0 flex-1 flex-row items-center gap-2">{children}</View>
      )}
      {!hideIcon ? (
        <Animated.View style={chevronStyle} className="shrink-0 items-center justify-center">
          {icon ?? (
            <ChevronDownIcon
              size={18}
              color={item.isOpen ? colors.primary : colors.mutedForeground}
            />
          )}
        </Animated.View>
      ) : null}
    </PressableFeedback>
  )
}

export interface AccordionContentProps extends ViewProps {
  contentClassName?: string
  contentStyle?: StyleProp<ViewStyle>
}

export function AccordionContent({
  children,
  className,
  contentClassName,
  style,
  contentStyle,
  ...props
}: AccordionContentProps) {
  const accordion = useContext(AccordionContext)
  const item = useContext(AccordionItemContext)
  if (!accordion || !item) {
    throw new Error('AccordionContent must be used within an AccordionItem')
  }

  const animationsEnabled = useAnimationEnabled(accordion.disableAnimation)
  const [mounted, setMounted] = useState(item.isOpen)
  const progress = useSharedValue(item.isOpen ? 1 : 0)
  const measuredHeight = useSharedValue(0)

  useEffect(() => {
    if (item.isOpen) {
      setMounted(true)
      progress.value = animationsEnabled
        ? withTiming(1, { duration: 220, easing: Easing.out(Easing.cubic) })
        : 1
      return undefined
    }

    if (!animationsEnabled) {
      progress.value = 0
      setMounted(false)
      return undefined
    }

    progress.value = withTiming(0, { duration: 190, easing: Easing.out(Easing.cubic) })
    const timer = setTimeout(() => {
      setMounted(false)
    }, 200)
    return () => clearTimeout(timer)
  }, [item.isOpen, animationsEnabled, progress])

  const handleLayout = useCallback(
    (event: LayoutChangeEvent) => {
      const nextHeight = event.nativeEvent.layout.height
      if (nextHeight > 0 && nextHeight !== measuredHeight.value) {
        measuredHeight.value = nextHeight
      }
    },
    [measuredHeight],
  )

  const containerAnimatedStyle = useAnimatedStyle(() => {
    const height = measuredHeight.value
    const p = progress.value
    if (height <= 0) {
      return {
        opacity: p,
        overflow: 'hidden',
      }
    }
    return {
      opacity: p,
      height: p * height,
      overflow: 'hidden',
    }
  })

  if (!mounted) {
    return null
  }

  const isSurface = accordion.variant === 'surface'
  const isPrimitiveChild = typeof children === 'string' || typeof children === 'number'

  return (
    <Animated.View
      style={[containerAnimatedStyle, style]}
      pointerEvents={item.isOpen ? 'auto' : 'none'}
      accessibilityElementsHidden={!item.isOpen}
      importantForAccessibility={item.isOpen ? 'yes' : 'no-hide-descendants'}
      className={className}
      {...props}
    >
      <View
        onLayout={handleLayout}
        className={cn('shrink-0 pb-4 pt-0.5', isSurface ? 'px-4' : 'px-1', contentClassName)}
        style={contentStyle}
      >
        {isPrimitiveChild ? (
          <Text className="text-sm leading-relaxed text-muted-foreground">{children}</Text>
        ) : (
          children
        )}
      </View>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  divider: {
    height: StyleSheet.hairlineWidth,
  },
})
