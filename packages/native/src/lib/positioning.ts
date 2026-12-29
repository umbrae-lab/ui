export type Placement = 'top' | 'bottom' | 'left' | 'right'
export type Alignment = 'start' | 'center' | 'end'

export interface LayoutPosition {
  pageX: number
  pageY: number
  width: number
  height: number
}

export interface ContentSize {
  width: number
  height: number
}

export interface ViewportSize {
  width: number
  height: number
}

export interface SafeInsets {
  top?: number
  bottom?: number
  left?: number
  right?: number
}

export interface ComputeRelativePositionArgs {
  triggerPosition: LayoutPosition
  contentLayout: ContentSize
  dimensions: ViewportSize
  placement?: Placement
  align?: Alignment
  offset?: number
  alignOffset?: number
  avoidCollisions?: boolean
  insets?: SafeInsets
  isRTL?: boolean
}

export interface RelativePositionResult {
  position: 'absolute'
  top: number
  left: number
  placement: Placement
}

function flipPlacement(placement: Placement): Placement {
  switch (placement) {
    case 'top':
      return 'bottom'
    case 'bottom':
      return 'top'
    case 'left':
      return 'right'
    case 'right':
      return 'left'
  }
}

function clamp(value: number, min: number, max: number): number {
  if (max < min) return min
  return Math.min(Math.max(value, min), max)
}

/**
 * 纯函数相对定位计算：根据触发器位置、浮层尺寸与安全区自动完成侧边翻转与边界避障。
 * 供 Popover、Select、Menu 等浮层组件共用，可在 Node 环境下直接单测。
 */
export function computeRelativePosition({
  triggerPosition,
  contentLayout,
  dimensions,
  placement = 'bottom',
  align = 'center',
  offset = 8,
  alignOffset = 0,
  avoidCollisions = true,
  insets,
  isRTL = false,
}: ComputeRelativePositionArgs): RelativePositionResult {
  const insetTop = insets?.top ?? 8
  const insetBottom = insets?.bottom ?? 8
  const insetLeft = insets?.left ?? 8
  const insetRight = insets?.right ?? 8

  let resolvedPlacement: Placement = placement
  if (avoidCollisions) {
    const spaceTop = triggerPosition.pageY - insetTop
    const spaceBottom =
      dimensions.height - insetBottom - (triggerPosition.pageY + triggerPosition.height)
    const spaceLeft = triggerPosition.pageX - insetLeft
    const spaceRight =
      dimensions.width - insetRight - (triggerPosition.pageX + triggerPosition.width)

    if (
      placement === 'bottom' &&
      spaceBottom < contentLayout.height + offset &&
      spaceTop > spaceBottom
    ) {
      resolvedPlacement = flipPlacement(placement)
    } else if (
      placement === 'top' &&
      spaceTop < contentLayout.height + offset &&
      spaceBottom > spaceTop
    ) {
      resolvedPlacement = flipPlacement(placement)
    } else if (
      placement === 'right' &&
      spaceRight < contentLayout.width + offset &&
      spaceLeft > spaceRight
    ) {
      resolvedPlacement = flipPlacement(placement)
    } else if (
      placement === 'left' &&
      spaceLeft < contentLayout.width + offset &&
      spaceRight > spaceLeft
    ) {
      resolvedPlacement = flipPlacement(placement)
    }
  }

  let top = 0
  let left = 0

  if (resolvedPlacement === 'top' || resolvedPlacement === 'bottom') {
    const rawTop =
      resolvedPlacement === 'top'
        ? triggerPosition.pageY - contentLayout.height - offset
        : triggerPosition.pageY + triggerPosition.height + offset
    top = avoidCollisions
      ? clamp(rawTop, insetTop, dimensions.height - insetBottom - contentLayout.height)
      : rawTop

    const effectiveAlign: Alignment =
      isRTL && align === 'start' ? 'end' : isRTL && align === 'end' ? 'start' : align

    let rawLeft = triggerPosition.pageX
    if (effectiveAlign === 'start') {
      rawLeft = triggerPosition.pageX + alignOffset
    } else if (effectiveAlign === 'end') {
      rawLeft = triggerPosition.pageX + triggerPosition.width - contentLayout.width - alignOffset
    } else {
      rawLeft =
        triggerPosition.pageX + triggerPosition.width / 2 - contentLayout.width / 2 + alignOffset
    }

    left = avoidCollisions
      ? clamp(rawLeft, insetLeft, dimensions.width - insetRight - contentLayout.width)
      : rawLeft
  } else {
    const rawLeft =
      resolvedPlacement === 'left'
        ? triggerPosition.pageX - contentLayout.width - offset
        : triggerPosition.pageX + triggerPosition.width + offset
    left = avoidCollisions
      ? clamp(rawLeft, insetLeft, dimensions.width - insetRight - contentLayout.width)
      : rawLeft

    let rawTop = triggerPosition.pageY
    if (align === 'start') {
      rawTop = triggerPosition.pageY + alignOffset
    } else if (align === 'end') {
      rawTop = triggerPosition.pageY + triggerPosition.height - contentLayout.height - alignOffset
    } else {
      rawTop =
        triggerPosition.pageY + triggerPosition.height / 2 - contentLayout.height / 2 + alignOffset
    }

    top = avoidCollisions
      ? clamp(rawTop, insetTop, dimensions.height - insetBottom - contentLayout.height)
      : rawTop
  }

  return {
    position: 'absolute',
    top,
    left,
    placement: resolvedPlacement,
  }
}
