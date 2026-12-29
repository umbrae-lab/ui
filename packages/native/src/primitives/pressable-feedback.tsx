import type { ReactNode } from 'react'
import { Pressable, StyleSheet, type GestureResponderEvent, type PressableProps } from 'react-native'
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated'
import { cn } from '../lib/cn'
import { useAnimationEnabled } from '../provider/umi-native-provider'
import { springConfigs } from '../theme/tokens'

export type FeedbackVariant = 'scale' | 'highlight' | 'scale-highlight' | 'none'

export interface PressableFeedbackProps extends Omit<PressableProps, 'children'> {
  children?: ReactNode
  /** 按压反馈类型：缩放、高光遮罩、两者结合或关闭。 */
  feedback?: FeedbackVariant
  /** 按下时的缩放比例，默认 0.97。 */
  scaleTo?: number
  /** 高光遮罩颜色，默认使用半透明前景色。 */
  highlightColor?: string
  /** 高光最大不透明度，默认 0.08。 */
  highlightOpacity?: number
  /** 单独关闭该组件的按压动画。 */
  disableAnimation?: boolean
}

export function PressableFeedback({
  children,
  className,
  style,
  feedback = 'scale-highlight',
  scaleTo = 0.97,
  highlightColor = 'rgba(128, 128, 128, 1)',
  highlightOpacity = 0.08,
  disableAnimation = false,
  disabled,
  onPressIn,
  onPressOut,
  ...props
}: PressableFeedbackProps) {
  const animationsEnabled = useAnimationEnabled(disableAnimation)
  const scale = useSharedValue(1)
  const highlight = useSharedValue(0)

  const enableScale = animationsEnabled && (feedback === 'scale' || feedback === 'scale-highlight')
  const enableHighlight =
    animationsEnabled && (feedback === 'highlight' || feedback === 'scale-highlight')

  const animatedContainerStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }))

  const animatedHighlightStyle = useAnimatedStyle(() => ({
    opacity: highlight.value,
  }))

  const handlePressIn = (event: GestureResponderEvent) => {
    if (!disabled) {
      if (enableScale) {
        scale.value = withSpring(scaleTo, springConfigs.snappy)
      }
      if (enableHighlight) {
        highlight.value = withTiming(highlightOpacity, { duration: 110 })
      }
    }
    onPressIn?.(event)
  }

  const handlePressOut = (event: GestureResponderEvent) => {
    if (enableScale) {
      scale.value = withSpring(1, springConfigs.snappy)
    }
    if (enableHighlight) {
      highlight.value = withTiming(0, { duration: 160 })
    }
    onPressOut?.(event)
  }

  return (
    <Animated.View style={enableScale ? animatedContainerStyle : undefined}>
      <Pressable
        disabled={disabled}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        className={cn('relative overflow-hidden', disabled && 'opacity-50', className)}
        style={typeof style === 'function' ? undefined : style}
        {...props}
      >
        {children}
        {enableHighlight ? (
          <Animated.View
            pointerEvents="none"
            style={[
              StyleSheet.absoluteFillObject,
              { backgroundColor: highlightColor },
              animatedHighlightStyle,
            ]}
          />
        ) : null}
      </Pressable>
    </Animated.View>
  )
}
