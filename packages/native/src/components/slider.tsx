import { type ReactNode, useCallback, useEffect, useMemo, useRef } from 'react'
import {
  type GestureResponderEvent,
  type LayoutChangeEvent,
  Pressable,
  type StyleProp,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated'
import { cn } from '../lib/cn'
import { useControllableState } from '../lib/use-controllable-state'
import { useAnimationEnabled, useUmiTheme } from '../provider/umi-native-provider'
import { springConfigs } from '../theme/tokens'

const sliderSizeMetrics = {
  sm: { trackHeight: 4, thumbSize: 16, hitHeight: 32 },
  default: { trackHeight: 6, thumbSize: 20, hitHeight: 36 },
  lg: { trackHeight: 8, thumbSize: 24, hitHeight: 40 },
} as const

function countDecimals(step: number): number {
  if (!Number.isFinite(step) || Math.floor(step) === step) return 0
  const text = step.toString()
  const dot = text.indexOf('.')
  return dot === -1 ? 0 : text.length - dot - 1
}

function clampAndSnap(raw: number, min: number, max: number, step: number): number {
  if (max <= min) return min
  const clamped = Math.min(max, Math.max(min, raw))
  if (step <= 0) return clamped
  const snapped = min + Math.round((clamped - min) / step) * step
  const decimals = countDecimals(step)
  const rounded = decimals > 0 ? Number(snapped.toFixed(decimals)) : Math.round(snapped)
  return Math.min(max, Math.max(min, rounded))
}

export interface SliderProps {
  /** 受控数值。 */
  value?: number
  /** 非受控初始值，默认 0。 */
  defaultValue?: number
  /** 最小值，默认 0。 */
  min?: number
  /** 最大值，默认 100。 */
  max?: number
  /** 步进值，默认 1。 */
  step?: number
  /** 拖动或点击轨道时的实时值变化回调。 */
  onValueChange?: (value: number) => void
  /** 松手或完成点选后的最终提交回调。 */
  onValueCommit?: (value: number) => void
  /** 禁用滑块。 */
  disabled?: boolean
  /** 在顶部右侧显示当前数值。 */
  showValue?: boolean
  /** 可选顶部标签。 */
  label?: ReactNode
  /** 自定义数值格式化展示。 */
  formatValue?: (value: number) => string
  /** 尺寸规格。 */
  size?: 'sm' | 'default' | 'lg'
  /** 关闭弹性动画。 */
  disableAnimation?: boolean
  className?: string
  style?: StyleProp<ViewStyle>
  accessibilityLabel?: string
  testID?: string
}

export function Slider({
  value,
  defaultValue = 0,
  min = 0,
  max = 100,
  step = 1,
  onValueChange,
  onValueCommit,
  disabled = false,
  showValue = false,
  label,
  formatValue,
  size = 'default',
  disableAnimation = false,
  className,
  style,
  accessibilityLabel,
  testID,
}: SliderProps) {
  const { colors } = useUmiTheme()
  const animationsEnabled = useAnimationEnabled(disableAnimation)

  const [currentValue, setCurrentValue] = useControllableState<number>({
    value,
    defaultValue: clampAndSnap(defaultValue, min, max, step),
    onChange: onValueChange,
  })

  const clampedValue = clampAndSnap(currentValue, min, max, step)
  const ratio = max > min ? (clampedValue - min) / (max - min) : 0
  const metrics = sliderSizeMetrics[size]

  const trackWidthSV = useSharedValue(0)
  const progressSV = useSharedValue(ratio)
  const thumbScaleSV = useSharedValue(1)

  const trackWidthRef = useRef(0)
  const isDraggingRef = useRef(false)
  const didCommitRef = useRef(false)
  const lastValueRef = useRef(clampedValue)
  const onValueCommitRef = useRef(onValueCommit)
  onValueCommitRef.current = onValueCommit
  lastValueRef.current = clampedValue

  useEffect(() => {
    if (isDraggingRef.current) return
    if (animationsEnabled) {
      progressSV.value = withSpring(ratio, springConfigs.snappy)
    } else {
      progressSV.value = ratio
    }
  }, [ratio, animationsEnabled, progressSV])

  const valueFromX = useCallback(
    (x: number): number => {
      const width = trackWidthRef.current
      if (width <= 0) return lastValueRef.current
      const clampedRatio = Math.min(1, Math.max(0, x / width))
      return clampAndSnap(min + clampedRatio * (max - min), min, max, step)
    },
    [min, max, step],
  )

  const ratioForValue = useCallback(
    (val: number): number => (max > min ? (val - min) / (max - min) : 0),
    [min, max],
  )

  const panGesture = useMemo(
    () =>
      Gesture.Pan()
        .enabled(!disabled)
        .minDistance(0)
        .runOnJS(true)
        .onBegin((event) => {
          isDraggingRef.current = true
          didCommitRef.current = false
          if (animationsEnabled) {
            thumbScaleSV.value = withSpring(1.16, springConfigs.snappy)
          }
          const nextVal = valueFromX(event.x)
          lastValueRef.current = nextVal
          progressSV.value = ratioForValue(nextVal)
          setCurrentValue(nextVal)
        })
        .onUpdate((event) => {
          const nextVal = valueFromX(event.x)
          lastValueRef.current = nextVal
          progressSV.value = ratioForValue(nextVal)
          setCurrentValue(nextVal)
        })
        .onEnd((event) => {
          const nextVal = valueFromX(event.x)
          lastValueRef.current = nextVal
          didCommitRef.current = true
          const nextRatio = ratioForValue(nextVal)
          progressSV.value = animationsEnabled
            ? withSpring(nextRatio, springConfigs.snappy)
            : nextRatio
          setCurrentValue(nextVal)
          onValueCommitRef.current?.(nextVal)
        })
        .onFinalize(() => {
          if (isDraggingRef.current && !didCommitRef.current) {
            onValueCommitRef.current?.(lastValueRef.current)
          }
          isDraggingRef.current = false
          didCommitRef.current = false
          if (animationsEnabled) {
            thumbScaleSV.value = withSpring(1, springConfigs.snappy)
          } else {
            thumbScaleSV.value = 1
          }
        }),
    [
      disabled,
      animationsEnabled,
      valueFromX,
      ratioForValue,
      setCurrentValue,
      progressSV,
      thumbScaleSV,
    ],
  )

  const handleTrackLayout = (event: LayoutChangeEvent) => {
    const width = event.nativeEvent.layout.width
    trackWidthRef.current = width
    trackWidthSV.value = width
  }

  const handleTrackPress = (event: GestureResponderEvent) => {
    if (disabled || isDraggingRef.current) return
    const nextVal = valueFromX(event.nativeEvent.locationX)
    lastValueRef.current = nextVal
    const nextRatio = ratioForValue(nextVal)
    progressSV.value = animationsEnabled ? withSpring(nextRatio, springConfigs.snappy) : nextRatio
    setCurrentValue(nextVal)
    onValueCommitRef.current?.(nextVal)
  }

  const animatedFillStyle = useAnimatedStyle(() => ({
    width: progressSV.value * trackWidthSV.value,
  }))

  const animatedThumbStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: progressSV.value * trackWidthSV.value },
      { scale: thumbScaleSV.value },
    ],
  }))

  const formattedValue = formatValue ? formatValue(clampedValue) : String(clampedValue)
  const hasHeader = (label !== undefined && label !== null) || showValue

  return (
    <View
      testID={testID}
      accessibilityRole="adjustable"
      accessibilityLabel={accessibilityLabel ?? (typeof label === 'string' ? label : undefined)}
      accessibilityValue={{ min, max, now: clampedValue, text: formattedValue }}
      accessibilityState={{ disabled }}
      className={cn('w-full gap-1.5', disabled && 'opacity-50', className)}
      style={style}
    >
      {hasHeader ? (
        <View className="flex-row items-center justify-between gap-2">
          {label !== undefined && label !== null ? (
            typeof label === 'string' || typeof label === 'number' ? (
              <Text
                className="text-sm font-medium text-foreground"
                style={{ color: colors.foreground }}
              >
                {label}
              </Text>
            ) : (
              label
            )
          ) : (
            <View />
          )}
          {showValue ? (
            <Text
              className="text-sm font-medium text-muted-foreground"
              style={{ color: colors.mutedForeground }}
            >
              {formattedValue}
            </Text>
          ) : null}
        </View>
      ) : null}

      <View style={{ paddingHorizontal: metrics.thumbSize / 2 }}>
        <GestureDetector gesture={panGesture}>
          <Pressable
            disabled={disabled}
            onPress={handleTrackPress}
            onLayout={handleTrackLayout}
            className="w-full justify-center"
            style={{ height: metrics.hitHeight }}
          >
            <View
              className="w-full overflow-hidden rounded-full bg-surface-tertiary"
              style={{
                height: metrics.trackHeight,
                borderRadius: metrics.trackHeight / 2,
                backgroundColor: colors.surfaceTertiary,
              }}
            >
              <Animated.View
                style={[
                  {
                    height: metrics.trackHeight,
                    borderRadius: metrics.trackHeight / 2,
                    backgroundColor: colors.primary,
                  },
                  animatedFillStyle,
                ]}
              />
            </View>

            <Animated.View
              pointerEvents="none"
              style={[
                styles.thumb,
                {
                  width: metrics.thumbSize,
                  height: metrics.thumbSize,
                  borderRadius: metrics.thumbSize / 2,
                  left: -metrics.thumbSize / 2,
                  top: (metrics.hitHeight - metrics.thumbSize) / 2,
                  borderColor: colors.primary,
                },
                animatedThumbStyle,
              ]}
            />
          </Pressable>
        </GestureDetector>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  thumb: {
    position: 'absolute',
    backgroundColor: '#ffffff',
    borderWidth: 2,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.16,
    shadowRadius: 4,
    elevation: 3,
  },
})
