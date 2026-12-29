import { useEffect } from 'react'
import { Text, View, type ViewProps } from 'react-native'
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated'
import Svg, { Circle } from 'react-native-svg'
import { cn } from '../lib/cn'
import { useAnimationEnabled, useUmiTheme } from '../provider/umi-native-provider'

export type SpinnerSize = 'sm' | 'default' | 'lg'
export type SpinnerColor =
  | 'primary'
  | 'foreground'
  | 'muted'
  | 'destructive'
  | 'success'
  | 'warning'
  | (string & {})

export interface SpinnerProps extends Omit<ViewProps, 'children'> {
  /** 尺寸预设或自定义像素值，默认 `'default'` (20)。 */
  size?: SpinnerSize | number
  /** 主题语义色或任意合法颜色值，默认 `'primary'`。 */
  color?: SpinnerColor
  /** 圆弧描边宽度，默认按尺寸自动计算。 */
  strokeWidth?: number
  /** 可选加载文案，展示在图标右侧并作为无障碍标签。 */
  label?: string
  /** 文案的 Tailwind 样式覆盖。 */
  labelClassName?: string
  /** 单独关闭旋转动画。 */
  disableAnimation?: boolean
}

const SIZE_MAP: Record<SpinnerSize, number> = {
  sm: 16,
  default: 20,
  lg: 28,
}

const STROKE_MAP: Record<SpinnerSize, number> = {
  sm: 2.4,
  default: 2.5,
  lg: 2.8,
}

export function Spinner({
  size = 'default',
  color = 'primary',
  strokeWidth,
  label,
  labelClassName,
  disableAnimation = false,
  className,
  accessibilityLabel,
  ...props
}: SpinnerProps) {
  const { colors } = useUmiTheme()
  const animationsEnabled = useAnimationEnabled(disableAnimation)
  const rotation = useSharedValue(0)

  const dimension = typeof size === 'number' ? size : SIZE_MAP[size]
  const resolvedStrokeWidth =
    strokeWidth ?? (typeof size === 'number' ? Math.max(2, size * 0.12) : STROKE_MAP[size])

  const resolvedColor = resolveSpinnerColor(color, colors)

  useEffect(() => {
    if (!animationsEnabled) {
      cancelAnimation(rotation)
      rotation.value = 0
      return
    }
    rotation.value = 0
    rotation.value = withRepeat(withTiming(360, { duration: 900, easing: Easing.linear }), -1)
    return () => {
      cancelAnimation(rotation)
    }
  }, [animationsEnabled, rotation])

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }))

  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel ?? label ?? 'Loading'}
      accessibilityState={{ busy: true }}
      className={cn('flex-row items-center justify-center gap-2', className)}
      {...props}
    >
      <Animated.View style={[{ width: dimension, height: dimension }, animatedStyle]}>
        <Svg width={dimension} height={dimension} viewBox="0 0 24 24" fill="none">
          <Circle
            cx={12}
            cy={12}
            r={9}
            stroke={resolvedColor}
            strokeWidth={resolvedStrokeWidth}
            opacity={0.2}
          />
          <Circle
            cx={12}
            cy={12}
            r={9}
            stroke={resolvedColor}
            strokeWidth={resolvedStrokeWidth}
            strokeDasharray={[18, 42]}
            strokeLinecap="round"
          />
        </Svg>
      </Animated.View>
      {label ? (
        <Text className={cn('text-sm font-medium text-muted-foreground', labelClassName)}>
          {label}
        </Text>
      ) : null}
    </View>
  )
}

function resolveSpinnerColor(
  color: SpinnerColor,
  colors: ReturnType<typeof useUmiTheme>['colors'],
): string {
  switch (color) {
    case 'primary':
      return colors.primary
    case 'foreground':
      return colors.foreground
    case 'muted':
      return colors.mutedForeground
    case 'destructive':
      return colors.destructive
    case 'success':
      return colors.success
    case 'warning':
      return colors.warning
    default:
      return color
  }
}
