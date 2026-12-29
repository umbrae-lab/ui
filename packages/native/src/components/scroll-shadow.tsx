import { useCallback, useEffect, useRef, useState } from 'react'
import {
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  ScrollView,
  type ScrollViewProps,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import { cn } from '../lib/cn'
import { useAnimationEnabled, useUmiTheme } from '../provider/umi-native-provider'

export type ScrollShadowOrientation = 'vertical' | 'horizontal'
export type ScrollShadowVisibility = 'auto' | 'top' | 'bottom' | 'left' | 'right' | 'both' | 'none'

export interface ScrollShadowProps extends Omit<ScrollViewProps, 'horizontal'> {
  /** 滚动方向，默认 vertical。 */
  orientation?: ScrollShadowOrientation
  /** 边缘渐变阴影深度（px），默认 32。 */
  size?: number
  /** 是否隐藏原生滚动条，默认 true。 */
  hideScrollBar?: boolean
  /** 启用或关闭边缘阴影，默认 true。 */
  isEnabled?: boolean
  /** 阴影基底色，默认跟随当前主题 background。 */
  shadowColor?: string
  /** 手动覆盖阴影显示策略，默认 auto 自动根据溢出判断。 */
  visibility?: ScrollShadowVisibility
  /** 外层包裹容器类名。 */
  containerClassName?: string
  /** 外层包裹容器样式。 */
  containerStyle?: StyleProp<ViewStyle>
}

interface ShadowLayerSpec {
  id: string
  ratio: number
  opacity: number
}

/**
 * 通过从边缘叠加多层递增透明度的半透明视图构造无接缝指数衰减渐隐，
 * 无需额外渐变原生依赖，在 iOS / Android / Web 预览中视觉一致。
 */
const SHADOW_LAYERS: readonly ShadowLayerSpec[] = [
  { id: 'l1', ratio: 1, opacity: 0.12 },
  { id: 'l2', ratio: 0.76, opacity: 0.18 },
  { id: 'l3', ratio: 0.54, opacity: 0.26 },
  { id: 'l4', ratio: 0.34, opacity: 0.38 },
  { id: 'l5', ratio: 0.18, opacity: 0.56 },
  { id: 'l6', ratio: 0.08, opacity: 0.72 },
]

const OVERFLOW_THRESHOLD = 2

export function ScrollShadow({
  orientation = 'vertical',
  size = 32,
  hideScrollBar = true,
  isEnabled = true,
  shadowColor,
  visibility = 'auto',
  containerClassName,
  containerStyle,
  className,
  showsVerticalScrollIndicator,
  showsHorizontalScrollIndicator,
  scrollEventThrottle = 16,
  onScroll,
  onLayout,
  onContentSizeChange,
  children,
  ...props
}: ScrollShadowProps) {
  const { colors } = useUmiTheme()
  const animationsEnabled = useAnimationEnabled()
  const isHorizontal = orientation === 'horizontal'
  const resolvedColor = shadowColor ?? colors.background

  const metricsRef = useRef({
    offset: 0,
    containerSize: 0,
    contentSize: 0,
  })

  const [edges, setEdges] = useState({ start: false, end: false })

  const recomputeEdges = useCallback(() => {
    const { offset, containerSize, contentSize } = metricsRef.current
    if (containerSize <= 0 || contentSize <= 0) return

    const maxScroll = contentSize - containerSize
    const nextStart = maxScroll > OVERFLOW_THRESHOLD && offset > OVERFLOW_THRESHOLD
    const nextEnd = maxScroll > OVERFLOW_THRESHOLD && maxScroll - offset > OVERFLOW_THRESHOLD

    setEdges((prev) =>
      prev.start === nextStart && prev.end === nextEnd ? prev : { start: nextStart, end: nextEnd },
    )
  }, [])

  const handleLayout = useCallback(
    (event: LayoutChangeEvent) => {
      const { width, height } = event.nativeEvent.layout
      metricsRef.current.containerSize = isHorizontal ? width : height
      recomputeEdges()
      onLayout?.(event)
    },
    [isHorizontal, onLayout, recomputeEdges],
  )

  const handleContentSizeChange = useCallback(
    (width: number, height: number) => {
      metricsRef.current.contentSize = isHorizontal ? width : height
      recomputeEdges()
      onContentSizeChange?.(width, height)
    },
    [isHorizontal, onContentSizeChange, recomputeEdges],
  )

  const handleScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent
      metricsRef.current.offset = isHorizontal ? contentOffset.x : contentOffset.y
      metricsRef.current.contentSize = isHorizontal ? contentSize.width : contentSize.height
      metricsRef.current.containerSize = isHorizontal
        ? layoutMeasurement.width
        : layoutMeasurement.height
      recomputeEdges()
      onScroll?.(event)
    },
    [isHorizontal, onScroll, recomputeEdges],
  )

  const showStart =
    isEnabled &&
    (visibility === 'both' ||
      (visibility === 'top' && !isHorizontal) ||
      (visibility === 'left' && isHorizontal) ||
      (visibility === 'auto' && edges.start))

  const showEnd =
    isEnabled &&
    (visibility === 'both' ||
      (visibility === 'bottom' && !isHorizontal) ||
      (visibility === 'right' && isHorizontal) ||
      (visibility === 'auto' && edges.end))

  const startOpacity = useSharedValue(showStart ? 1 : 0)
  const endOpacity = useSharedValue(showEnd ? 1 : 0)

  useEffect(() => {
    const target = showStart ? 1 : 0
    startOpacity.value = animationsEnabled ? withTiming(target, { duration: 150 }) : target
  }, [showStart, animationsEnabled, startOpacity])

  useEffect(() => {
    const target = showEnd ? 1 : 0
    endOpacity.value = animationsEnabled ? withTiming(target, { duration: 150 }) : target
  }, [showEnd, animationsEnabled, endOpacity])

  const startAnimatedStyle = useAnimatedStyle(() => ({
    opacity: startOpacity.value,
  }))

  const endAnimatedStyle = useAnimatedStyle(() => ({
    opacity: endOpacity.value,
  }))

  return (
    <View className={cn('relative overflow-hidden', containerClassName)} style={containerStyle}>
      <ScrollView
        horizontal={isHorizontal}
        showsVerticalScrollIndicator={hideScrollBar ? false : showsVerticalScrollIndicator}
        showsHorizontalScrollIndicator={hideScrollBar ? false : showsHorizontalScrollIndicator}
        scrollEventThrottle={scrollEventThrottle}
        onLayout={handleLayout}
        onContentSizeChange={handleContentSizeChange}
        onScroll={handleScroll}
        className={className}
        {...props}
      >
        {children}
      </ScrollView>

      {isEnabled ? (
        <>
          <Animated.View
            pointerEvents="none"
            style={[
              styles.edgeContainer,
              isHorizontal
                ? { top: 0, bottom: 0, left: 0, width: size }
                : { left: 0, right: 0, top: 0, height: size },
              startAnimatedStyle,
            ]}
          >
            {SHADOW_LAYERS.map((layer) => (
              <View
                key={`start-${layer.id}`}
                style={[
                  styles.edgeLayer,
                  isHorizontal
                    ? { top: 0, bottom: 0, left: 0, width: size * layer.ratio }
                    : { left: 0, right: 0, top: 0, height: size * layer.ratio },
                  { backgroundColor: resolvedColor, opacity: layer.opacity },
                ]}
              />
            ))}
          </Animated.View>

          <Animated.View
            pointerEvents="none"
            style={[
              styles.edgeContainer,
              isHorizontal
                ? { top: 0, bottom: 0, right: 0, width: size }
                : { left: 0, right: 0, bottom: 0, height: size },
              endAnimatedStyle,
            ]}
          >
            {SHADOW_LAYERS.map((layer) => (
              <View
                key={`end-${layer.id}`}
                style={[
                  styles.edgeLayer,
                  isHorizontal
                    ? { top: 0, bottom: 0, right: 0, width: size * layer.ratio }
                    : { left: 0, right: 0, bottom: 0, height: size * layer.ratio },
                  { backgroundColor: resolvedColor, opacity: layer.opacity },
                ]}
              />
            ))}
          </Animated.View>
        </>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  edgeContainer: {
    position: 'absolute',
    zIndex: 10,
  },
  edgeLayer: {
    position: 'absolute',
  },
})
