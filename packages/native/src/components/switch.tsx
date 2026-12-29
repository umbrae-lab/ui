import { useEffect } from 'react'
import { Pressable, type StyleProp, StyleSheet, type ViewStyle } from 'react-native'
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated'
import { cn } from '../lib/cn'
import { useControllableState } from '../lib/use-controllable-state'
import { useAnimationEnabled, useUmiTheme } from '../provider/umi-native-provider'
import { springConfigs } from '../theme/tokens'

const switchMetrics = {
  sm: { width: 36, height: 22, padding: 2, thumb: 18 },
  default: { width: 44, height: 26, padding: 2, thumb: 22 },
  lg: { width: 52, height: 30, padding: 2, thumb: 26 },
} as const

export interface SwitchProps {
  /** 受控开关态。 */
  checked?: boolean
  /** 非受控初始开关态。 */
  defaultChecked?: boolean
  /** 开关状态变更回调。 */
  onCheckedChange?: (checked: boolean) => void
  /** 禁用态。 */
  disabled?: boolean
  /** 尺寸规格。 */
  size?: 'sm' | 'default' | 'lg'
  /** 关闭弹簧过渡动画。 */
  disableAnimation?: boolean
  className?: string
  style?: StyleProp<ViewStyle>
  accessibilityLabel?: string
  testID?: string
}

export function Switch({
  checked,
  defaultChecked = false,
  onCheckedChange,
  disabled = false,
  size = 'default',
  disableAnimation = false,
  className,
  style,
  accessibilityLabel,
  testID,
}: SwitchProps) {
  const { colors } = useUmiTheme()
  const animationsEnabled = useAnimationEnabled(disableAnimation)

  const [isChecked, setIsChecked] = useControllableState<boolean>({
    value: checked,
    defaultValue: defaultChecked,
    onChange: onCheckedChange,
  })

  const metrics = switchMetrics[size]
  const travel = metrics.width - metrics.thumb - metrics.padding * 2
  const progress = useSharedValue(isChecked ? 1 : 0)

  useEffect(() => {
    if (animationsEnabled) {
      progress.value = withSpring(isChecked ? 1 : 0, springConfigs.snappy)
    } else {
      progress.value = isChecked ? 1 : 0
    }
  }, [isChecked, animationsEnabled, progress])

  const animatedTrackStyle = useAnimatedStyle(
    () => ({
      backgroundColor: interpolateColor(progress.value, [0, 1], [colors.input, colors.primary]),
    }),
    [colors.input, colors.primary],
  )

  const animatedThumbStyle = useAnimatedStyle(
    () => ({
      transform: [{ translateX: progress.value * travel }],
    }),
    [travel],
  )

  const handlePress = () => {
    if (disabled) return
    setIsChecked(!isChecked)
  }

  return (
    <Pressable
      testID={testID}
      disabled={disabled}
      onPress={handlePress}
      hitSlop={6}
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked: isChecked, disabled }}
      className={cn('self-start', disabled && 'opacity-50', className)}
      style={style}
    >
      <Animated.View
        className="justify-center rounded-full"
        style={[
          {
            width: metrics.width,
            height: metrics.height,
            padding: metrics.padding,
            borderRadius: metrics.height / 2,
          },
          animatedTrackStyle,
        ]}
      >
        <Animated.View
          style={[
            styles.thumb,
            {
              width: metrics.thumb,
              height: metrics.thumb,
              borderRadius: metrics.thumb / 2,
            },
            animatedThumbStyle,
          ]}
        />
      </Animated.View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  thumb: {
    backgroundColor: '#ffffff',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.16,
    shadowRadius: 3,
    elevation: 2,
  },
})
