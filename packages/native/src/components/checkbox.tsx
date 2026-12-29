import { type ReactNode, useEffect, useRef } from 'react'
import { Pressable, type StyleProp, Text, type ViewStyle } from 'react-native'
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated'
import { cn } from '../lib/cn'
import { useControllableState } from '../lib/use-controllable-state'
import { CheckIcon, MinusIcon } from '../primitives/icons'
import { useAnimationEnabled, useUmiTheme } from '../provider/umi-native-provider'
import { springConfigs } from '../theme/tokens'

export type CheckedState = boolean | 'indeterminate'

const checkboxSizeMetrics = {
  sm: { box: 18, radius: 6, icon: 12, textClass: 'text-xs leading-4' },
  default: { box: 20, radius: 6, icon: 14, textClass: 'text-sm leading-5' },
  lg: { box: 24, radius: 8, icon: 16, textClass: 'text-base leading-6' },
} as const

export interface CheckboxProps {
  /** 受控勾选态，支持半选态 'indeterminate'。 */
  checked?: CheckedState
  /** 非受控初始勾选态。 */
  defaultChecked?: CheckedState
  /** 勾选状态变更回调。 */
  onCheckedChange?: (checked: boolean) => void
  /** 禁用态。 */
  disabled?: boolean
  /** 错误态。 */
  invalid?: boolean
  /** 尺寸规格。 */
  size?: 'sm' | 'default' | 'lg'
  /** 可选右侧标签内容。 */
  label?: ReactNode
  /** 关闭此复选框的弹簧动画。 */
  disableAnimation?: boolean
  className?: string
  style?: StyleProp<ViewStyle>
  accessibilityLabel?: string
  testID?: string
}

export function Checkbox({
  checked,
  defaultChecked = false,
  onCheckedChange,
  disabled = false,
  invalid = false,
  size = 'default',
  label,
  disableAnimation = false,
  className,
  style,
  accessibilityLabel,
  testID,
}: CheckboxProps) {
  const { colors } = useUmiTheme()
  const animationsEnabled = useAnimationEnabled(disableAnimation)

  const [current, setCurrent] = useControllableState<CheckedState>({
    value: checked,
    defaultValue: defaultChecked,
    onChange: (next) => {
      onCheckedChange?.(next === true)
    },
  })

  const isSelected = current === true || current === 'indeterminate'
  const metrics = checkboxSizeMetrics[size]

  const boxScale = useSharedValue(1)
  const iconScale = useSharedValue(isSelected ? 1 : 0)
  const didMountRef = useRef(false)

  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true
      iconScale.value = isSelected ? 1 : 0
      return
    }
    if (animationsEnabled) {
      boxScale.value = withSequence(
        withTiming(0.88, { duration: 70 }),
        withSpring(1, springConfigs.snappy),
      )
      iconScale.value = withSpring(isSelected ? 1 : 0, springConfigs.snappy)
    } else {
      boxScale.value = 1
      iconScale.value = isSelected ? 1 : 0
    }
  }, [isSelected, animationsEnabled, boxScale, iconScale])

  const animatedBoxStyle = useAnimatedStyle(() => ({
    transform: [{ scale: boxScale.value }],
  }))

  const animatedIconStyle = useAnimatedStyle(() => ({
    transform: [{ scale: iconScale.value }],
    opacity: iconScale.value,
  }))

  const handlePress = () => {
    if (disabled) return
    setCurrent(current !== true)
  }

  const backgroundColor = isSelected
    ? invalid
      ? colors.destructive
      : colors.primary
    : colors.surface
  const borderColor = isSelected
    ? invalid
      ? colors.destructive
      : colors.primary
    : invalid
      ? colors.destructive
      : colors.input
  const iconColor = invalid ? colors.destructiveForeground : colors.primaryForeground

  const resolvedA11yLabel = accessibilityLabel ?? (typeof label === 'string' ? label : undefined)

  return (
    <Pressable
      testID={testID}
      disabled={disabled}
      onPress={handlePress}
      hitSlop={6}
      accessibilityRole="checkbox"
      accessibilityLabel={resolvedA11yLabel}
      accessibilityState={{
        checked: current === 'indeterminate' ? 'mixed' : current,
        disabled,
      }}
      className={cn(
        'flex-row items-center gap-2.5 self-start',
        disabled && 'opacity-50',
        className,
      )}
      style={style}
    >
      <Animated.View
        className="items-center justify-center border"
        style={[
          {
            width: metrics.box,
            height: metrics.box,
            borderRadius: metrics.radius,
            backgroundColor,
            borderColor,
            borderWidth: 1.5,
          },
          animatedBoxStyle,
        ]}
      >
        <Animated.View style={animatedIconStyle}>
          {current === 'indeterminate' ? (
            <MinusIcon size={metrics.icon} color={iconColor} strokeWidth={2.6} />
          ) : (
            <CheckIcon size={metrics.icon} color={iconColor} strokeWidth={2.6} />
          )}
        </Animated.View>
      </Animated.View>
      {label !== undefined && label !== null ? (
        typeof label === 'string' || typeof label === 'number' ? (
          <Text
            className={cn('text-foreground', metrics.textClass, invalid && 'text-destructive')}
            style={{ color: invalid ? colors.destructive : colors.foreground }}
          >
            {label}
          </Text>
        ) : (
          label
        )
      ) : null}
    </Pressable>
  )
}
