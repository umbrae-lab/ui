import { createContext, type ReactNode, useContext, useEffect, useMemo } from 'react'
import { Pressable, type PressableProps, Text, View, type ViewProps } from 'react-native'
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated'
import { cn } from '../lib/cn'
import { useControllableState } from '../lib/use-controllable-state'
import { useAnimationEnabled, useUmiTheme } from '../provider/umi-native-provider'
import { springConfigs } from '../theme/tokens'

interface RadioGroupContextValue {
  value: string
  disabled: boolean
  onSelect: (value: string) => void
}

const RadioGroupContext = createContext<RadioGroupContextValue | null>(null)

function useRadioGroupContext(): RadioGroupContextValue {
  const ctx = useContext(RadioGroupContext)
  if (!ctx) {
    throw new Error('RadioGroupItem must be rendered inside RadioGroup')
  }
  return ctx
}

export interface RadioGroupProps extends ViewProps {
  /** 受控选中值。 */
  value?: string
  /** 非受控初始选中值。 */
  defaultValue?: string
  /** 选中项变更回调。 */
  onValueChange?: (value: string) => void
  /** 排列方向：纵向或横向。 */
  orientation?: 'vertical' | 'horizontal'
  /** 禁用整个单选组。 */
  disabled?: boolean
}

export function RadioGroup({
  value,
  defaultValue = '',
  onValueChange,
  orientation = 'vertical',
  disabled = false,
  className,
  children,
  ...props
}: RadioGroupProps) {
  const [currentValue, setCurrentValue] = useControllableState<string>({
    value,
    defaultValue,
    onChange: onValueChange,
  })

  const contextValue = useMemo<RadioGroupContextValue>(
    () => ({
      value: currentValue,
      disabled,
      onSelect: setCurrentValue,
    }),
    [currentValue, disabled, setCurrentValue],
  )

  return (
    <RadioGroupContext.Provider value={contextValue}>
      <View
        accessibilityRole="radiogroup"
        accessibilityState={{ disabled }}
        className={cn(
          orientation === 'horizontal' ? 'flex-row flex-wrap gap-4' : 'flex-col gap-3',
          className,
        )}
        {...props}
      >
        {children}
      </View>
    </RadioGroupContext.Provider>
  )
}

const radioSizeMetrics = {
  sm: { outer: 18, inner: 8, labelClass: 'text-xs leading-4', descClass: 'text-xs leading-4' },
  default: {
    outer: 20,
    inner: 10,
    labelClass: 'text-sm leading-5',
    descClass: 'text-xs leading-4',
  },
  lg: { outer: 24, inner: 12, labelClass: 'text-base leading-6', descClass: 'text-sm leading-5' },
} as const

export interface RadioGroupItemProps extends Omit<PressableProps, 'children' | 'onPress'> {
  /** 选项值。 */
  value: string
  /** 主标签文本或节点。 */
  label?: ReactNode
  /** 可选副标题说明。 */
  description?: ReactNode
  /** 尺寸规格。 */
  size?: 'sm' | 'default' | 'lg'
  /** 自定义附加内容。 */
  children?: ReactNode
  /** 关闭内圆点弹簧动画。 */
  disableAnimation?: boolean
}

export function RadioGroupItem({
  value,
  label,
  description,
  disabled: itemDisabled = false,
  size = 'default',
  children,
  disableAnimation = false,
  className,
  style,
  accessibilityLabel,
  ...props
}: RadioGroupItemProps) {
  const group = useRadioGroupContext()
  const { colors } = useUmiTheme()
  const animationsEnabled = useAnimationEnabled(disableAnimation)

  const isSelected = group.value === value
  const isDisabled = Boolean(itemDisabled || group.disabled)
  const metrics = radioSizeMetrics[size]

  const dotScale = useSharedValue(isSelected ? 1 : 0)

  useEffect(() => {
    if (animationsEnabled) {
      dotScale.value = withSpring(isSelected ? 1 : 0, springConfigs.snappy)
    } else {
      dotScale.value = isSelected ? 1 : 0
    }
  }, [isSelected, animationsEnabled, dotScale])

  const animatedDotStyle = useAnimatedStyle(() => ({
    transform: [{ scale: dotScale.value }],
    opacity: dotScale.value,
  }))

  const handlePress = () => {
    if (isDisabled) return
    group.onSelect(value)
  }

  const resolvedA11yLabel = accessibilityLabel ?? (typeof label === 'string' ? label : value)

  const hasTextBlock =
    (label !== undefined && label !== null) ||
    (description !== undefined && description !== null) ||
    children !== undefined

  return (
    <Pressable
      disabled={isDisabled}
      onPress={handlePress}
      hitSlop={6}
      accessibilityRole="radio"
      accessibilityLabel={resolvedA11yLabel}
      accessibilityState={{
        selected: isSelected,
        checked: isSelected,
        disabled: isDisabled,
      }}
      className={cn(
        'flex-row items-start gap-2.5 self-start',
        isDisabled && 'opacity-50',
        className,
      )}
      style={typeof style === 'function' ? undefined : style}
      {...props}
    >
      <View
        className="mt-0.5 shrink-0 items-center justify-center rounded-full border-2"
        style={{
          width: metrics.outer,
          height: metrics.outer,
          borderRadius: metrics.outer / 2,
          borderColor: isSelected ? colors.primary : colors.input,
          backgroundColor: colors.surface,
        }}
      >
        <Animated.View
          style={[
            {
              width: metrics.inner,
              height: metrics.inner,
              borderRadius: metrics.inner / 2,
              backgroundColor: colors.primary,
            },
            animatedDotStyle,
          ]}
        />
      </View>
      {hasTextBlock ? (
        <View className="flex-shrink gap-0.5">
          {label !== undefined && label !== null ? (
            typeof label === 'string' || typeof label === 'number' ? (
              <Text
                className={cn('font-medium text-foreground', metrics.labelClass)}
                style={{ color: colors.foreground }}
              >
                {label}
              </Text>
            ) : (
              label
            )
          ) : null}
          {description !== undefined && description !== null ? (
            typeof description === 'string' || typeof description === 'number' ? (
              <Text
                className={cn('text-muted-foreground', metrics.descClass)}
                style={{ color: colors.mutedForeground }}
              >
                {description}
              </Text>
            ) : (
              description
            )
          ) : null}
          {children}
        </View>
      ) : null}
    </Pressable>
  )
}

export const Radio = RadioGroupItem
