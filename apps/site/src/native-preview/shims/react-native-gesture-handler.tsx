import { useRef, type ReactNode } from 'react'
import { View, type ViewProps } from './react-native'

export interface PanGestureEvent {
  translationX: number
  translationY: number
  velocityX: number
  velocityY: number
  x: number
  y: number
  absoluteX: number
  absoluteY: number
}

type PanHandler = (event: PanGestureEvent) => void

export class PanGestureBuilder {
  isEnabled = true
  minDist = 0
  offsetXThreshold: number | [number, number] | null = null
  offsetYThreshold: number | [number, number] | null = null
  beginHandler?: PanHandler
  startHandler?: PanHandler
  updateHandler?: PanHandler
  endHandler?: PanHandler
  finalizeHandler?: PanHandler

  enabled(value: boolean) {
    this.isEnabled = value
    return this
  }
  minDistance(value: number) {
    this.minDist = value
    return this
  }
  activeOffsetX(value: number | [number, number]) {
    this.offsetXThreshold = value
    return this
  }
  activeOffsetY(value: number | [number, number]) {
    this.offsetYThreshold = value
    return this
  }
  onBegin(handler: PanHandler) {
    this.beginHandler = handler
    return this
  }
  onStart(handler: PanHandler) {
    this.startHandler = handler
    return this
  }
  onUpdate(handler: PanHandler) {
    this.updateHandler = handler
    return this
  }
  onEnd(handler: PanHandler) {
    this.endHandler = handler
    return this
  }
  onFinalize(handler: PanHandler) {
    this.finalizeHandler = handler
    return this
  }
  runOnJS(_value: boolean) {
    return this
  }
}

export const Gesture = {
  Pan() {
    return new PanGestureBuilder()
  },
}

function exceedsThreshold(dx: number, dy: number, gesture: PanGestureBuilder): boolean {
  if (gesture.offsetYThreshold !== null) {
    if (Array.isArray(gesture.offsetYThreshold)) {
      const [neg, pos] = gesture.offsetYThreshold
      return dy <= neg || dy >= pos
    }
    return gesture.offsetYThreshold >= 0
      ? dy >= gesture.offsetYThreshold
      : dy <= gesture.offsetYThreshold
  }
  if (gesture.offsetXThreshold !== null) {
    if (Array.isArray(gesture.offsetXThreshold)) {
      const [neg, pos] = gesture.offsetXThreshold
      return dx <= neg || dx >= pos
    }
    return gesture.offsetXThreshold >= 0
      ? dx >= gesture.offsetXThreshold
      : dx <= gesture.offsetXThreshold
  }
  return Math.hypot(dx, dy) >= gesture.minDist
}

export function GestureDetector({
  gesture,
  children,
}: {
  gesture: PanGestureBuilder
  children?: ReactNode
}) {
  const hostRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<{
    tracking: boolean
    activated: boolean
    pointerId: number
    startX: number
    startY: number
    lastX: number
    lastY: number
    lastTime: number
  } | null>(null)

  const buildEvent = (e: React.PointerEvent<HTMLDivElement>): PanGestureEvent => {
    const rect = e.currentTarget.getBoundingClientRect()
    const drag = dragRef.current
    const now = performance.now()
    const dt = drag ? Math.max((now - drag.lastTime) / 1000, 0.016) : 0.016
    const vx = drag ? (e.clientX - drag.lastX) / dt : 0
    const vy = drag ? (e.clientY - drag.lastY) / dt : 0
    return {
      translationX: drag ? e.clientX - drag.startX : 0,
      translationY: drag ? e.clientY - drag.startY : 0,
      velocityX: vx,
      velocityY: vy,
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      absoluteX: e.clientX,
      absoluteY: e.clientY,
    }
  }

  return (
    <div
      ref={hostRef}
      className="relative z-10 flex w-full flex-col touch-none"
      onPointerDown={(e) => {
        if (!gesture.isEnabled) return
        const immediate =
          gesture.minDist === 0 &&
          gesture.offsetXThreshold === null &&
          gesture.offsetYThreshold === null
        dragRef.current = {
          tracking: true,
          activated: immediate,
          pointerId: e.pointerId,
          startX: e.clientX,
          startY: e.clientY,
          lastX: e.clientX,
          lastY: e.clientY,
          lastTime: performance.now(),
        }
        if (immediate) {
          try {
            hostRef.current?.setPointerCapture(e.pointerId)
          } catch {
            // ignore pointer capture errors in synthetic events
          }
          const ev = buildEvent(e)
          gesture.beginHandler?.(ev)
          gesture.startHandler?.(ev)
        }
      }}
      onPointerMove={(e) => {
        const drag = dragRef.current
        if (!gesture.isEnabled || !drag?.tracking) return
        const dx = e.clientX - drag.startX
        const dy = e.clientY - drag.startY
        if (!drag.activated) {
          if (!exceedsThreshold(dx, dy, gesture)) return
          drag.activated = true
          try {
            hostRef.current?.setPointerCapture(e.pointerId)
          } catch {
            // ignore
          }
          const startEv = buildEvent(e)
          gesture.beginHandler?.(startEv)
          gesture.startHandler?.(startEv)
        }
        const ev = buildEvent(e)
        drag.lastX = e.clientX
        drag.lastY = e.clientY
        drag.lastTime = performance.now()
        gesture.updateHandler?.(ev)
      }}
      onPointerUp={(e) => {
        const drag = dragRef.current
        if (!drag?.tracking) return
        const wasActivated = drag.activated
        const ev = buildEvent(e)
        dragRef.current = null
        if (wasActivated) {
          gesture.endHandler?.(ev)
          gesture.finalizeHandler?.(ev)
        }
      }}
      onPointerCancel={(e) => {
        const drag = dragRef.current
        if (!drag?.tracking) return
        const wasActivated = drag.activated
        const ev = buildEvent(e)
        dragRef.current = null
        if (wasActivated) {
          gesture.finalizeHandler?.(ev)
        }
      }}
    >
      {children}
    </div>
  )
}

export function GestureHandlerRootView({ className, ...props }: ViewProps) {
  return <View className={className ? `flex-1 ${className}` : 'flex-1'} {...props} />
}
