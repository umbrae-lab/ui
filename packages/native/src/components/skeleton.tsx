import { createContext, type ReactNode, useContext, useEffect, useMemo, useState } from 'react'
import { type LayoutChangeEvent, StyleSheet, View, type ViewProps } from 'react-native'
import Animated, {
  cancelAnimation,
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated'
import { cn } from '../lib/cn'
import { useAnimationEnabled, useUmiTheme } from '../provider/umi-native-provider'

export type SkeletonVariant = 'pulse' | 'shimmer' | 'none'

interface SkeletonGroupContextValue {
  isLoading: boolean
  variant: SkeletonVariant
}

const SkeletonGroupContext = createContext<SkeletonGroupContextValue | null>(null)

export interface SkeletonGroupProps extends ViewProps {
  /** 是否处于加载态，向下传递给内部所有 Skeleton，默认 `true`。 */
  isLoading?: boolean
  /** 骨架动画形式，默认 `'pulse'`。 */
  variant?: SkeletonVariant
  children?: ReactNode
}

export function SkeletonGroup({
  isLoading = true,
  variant = 'pulse',
  className,
  children,
  ...props
}: SkeletonGroupProps) {
  const value = useMemo<SkeletonGroupContextValue>(
    () => ({ isLoading, variant }),
    [isLoading, variant],
  )

  return (
    <SkeletonGroupContext.Provider value={value}>
      <View className={cn('gap-3', className)} {...props}>
        {children}
      </View>
    </SkeletonGroupContext.Provider>
  )
}

export interface SkeletonProps extends ViewProps {
  /** 为 `false` 时直接渲染 `children`，未传时继承外层 `SkeletonGroup` 或默认 `true`。 */
  isLoading?: boolean
  /** 动画模式：`pulse` 呼吸脉冲、`shimmer` 扫光或 `none` 静态。 */
  variant?: SkeletonVariant
  /** 便捷尺寸覆盖。 */
  width?: number | string
  height?: number | string
  radius?: number
  /** 单独关闭该骨架屏的动画。 */
  disableAnimation?: boolean
  children?: ReactNode
}

export function Skeleton({
  isLoading: isLoadingProp,
  variant: variantProp,
  width,
  height,
  radius,
  disableAnimation = false,
  className,
  style,
  onLayout,
  children,
  ...props
}: SkeletonProps) {
  const group = useContext(SkeletonGroupContext)
  const { colors, isDark } = useUmiTheme()
  const animationsEnabled = useAnimationEnabled(disableAnimation)

  const isLoading = isLoadingProp ?? group?.isLoading ?? true
  const variant = variantProp ?? group?.variant ?? 'pulse'

  const [measuredWidth, setMeasuredWidth] = useState(200)
  const pulse = useSharedValue(1)
  const shimmer = useSharedValue(0)

  useEffect(() => {
    if (!isLoading || !animationsEnabled || variant === 'none') {
      cancelAnimation(pulse)
      cancelAnimation(shimmer)
      pulse.value = 1
      shimmer.value = 0
      return
    }

    if (variant === 'pulse') {
      cancelAnimation(shimmer)
      shimmer.value = 0
      pulse.value = 1
      pulse.value = withRepeat(
        withSequence(
          withTiming(0.42, { duration: 750, easing: Easing.inOut(Easing.ease) }),
          withTiming(1, { duration: 750, easing: Easing.inOut(Easing.ease) }),
        ),
        -1,
      )
    } else {
      cancelAnimation(pulse)
      pulse.value = 1
      shimmer.value = 0
      shimmer.value = withRepeat(
        withTiming(1, { duration: 1250, easing: Easing.inOut(Easing.ease) }),
        -1,
      )
    }

    return () => {
      cancelAnimation(pulse)
      cancelAnimation(shimmer)
    }
  }, [isLoading, animationsEnabled, variant, pulse, shimmer])

  const pulseStyle = useAnimatedStyle(() => ({
    opacity: pulse.value,
  }))

  const shimmerStyle = useAnimatedStyle(() => {
    const travel = Math.max(measuredWidth, 80)
    return {
      transform: [
        { translateX: interpolate(shimmer.value, [0, 1], [-travel * 0.7, travel * 1.2]) },
      ],
    }
  }, [measuredWidth])

  if (!isLoading) {
    return <>{children}</>
  }

  const handleLayout = (event: LayoutChangeEvent) => {
    const nextWidth = event.nativeEvent.layout.width
    if (nextWidth > 0 && Math.abs(nextWidth - measuredWidth) > 2) {
      setMeasuredWidth(nextWidth)
    }
    onLayout?.(event)
  }

  const shimmerColor = isDark ? 'rgba(255, 255, 255, 0.09)' : 'rgba(255, 255, 255, 0.6)'

  return (
    <Animated.View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      onLayout={handleLayout}
      className={cn('relative overflow-hidden rounded-xl bg-surface-tertiary', className)}
      style={[
        { backgroundColor: colors.surfaceTertiary },
        width !== undefined ? { width } : undefined,
        height !== undefined ? { height } : undefined,
        radius !== undefined ? { borderRadius: radius } : undefined,
        variant === 'pulse' && animationsEnabled ? pulseStyle : undefined,
        style,
      ]}
      {...props}
    >
      {children != null ? (
        <View pointerEvents="none" style={styles.hiddenChildren}>
          {children}
        </View>
      ) : null}
      {variant === 'shimmer' && animationsEnabled ? (
        <Animated.View
          pointerEvents="none"
          style={[styles.shimmerSweep, { backgroundColor: shimmerColor }, shimmerStyle]}
        />
      ) : null}
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  hiddenChildren: {
    opacity: 0,
  },
  shimmerSweep: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: '45%',
  },
})
