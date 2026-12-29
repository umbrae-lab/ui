import { useMemo } from 'react'
import { useWindowDimensions, type LayoutRectangle } from 'react-native'
import {
  computeRelativePosition,
  type Alignment,
  type ComputeRelativePositionArgs,
  type LayoutPosition,
  type Placement,
  type RelativePositionResult,
  type SafeInsets,
} from '../lib/positioning'

export {
  computeRelativePosition,
  type Alignment,
  type ComputeRelativePositionArgs,
  type LayoutPosition,
  type Placement,
  type RelativePositionResult,
  type SafeInsets,
}

export interface UseRelativePositionOptions {
  triggerPosition: LayoutPosition | null
  contentLayout: LayoutRectangle | null
  placement?: Placement
  align?: Alignment
  offset?: number
  alignOffset?: number
  avoidCollisions?: boolean
  insets?: SafeInsets
  isRTL?: boolean
  disabled?: boolean
}

export function useRelativePosition({
  triggerPosition,
  contentLayout,
  placement = 'bottom',
  align = 'center',
  offset = 8,
  alignOffset = 0,
  avoidCollisions = true,
  insets,
  isRTL = false,
  disabled = false,
}: UseRelativePositionOptions) {
  const dimensions = useWindowDimensions()

  return useMemo(() => {
    if (disabled) {
      return { style: {} as const, placement }
    }
    if (!triggerPosition || !contentLayout) {
      return {
        style: {
          position: 'absolute' as const,
          opacity: 0,
          top: -9999,
          left: -9999,
        },
        placement,
      }
    }
    const result = computeRelativePosition({
      triggerPosition,
      contentLayout,
      dimensions,
      placement,
      align,
      offset,
      alignOffset,
      avoidCollisions,
      insets,
      isRTL,
    })
    return {
      style: {
        position: result.position,
        top: result.top,
        left: result.left,
      },
      placement: result.placement,
    }
  }, [
    disabled,
    triggerPosition,
    contentLayout,
    dimensions,
    placement,
    align,
    offset,
    alignOffset,
    avoidCollisions,
    insets,
    isRTL,
  ])
}
