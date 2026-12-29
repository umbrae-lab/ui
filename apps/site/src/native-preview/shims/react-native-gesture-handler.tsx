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
  beginHandler?: PanHandler
  startHandler?: PanHandler
  updateHandler?: PanHandler
  endHandler?: PanHandler
  finalizeHandler?: PanHandler

  enabled(value: boolean) {
    this.isEnabled = value
    return this
  }
  minDistance(_value: number) {
    return this
  }
  activeOffsetX(_value: number | [number, number]) {
    return this
  }
  activeOffsetY(_value: number | [number, number]) {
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

export function GestureDetector({
  gesture,
  children,
}: {
  gesture: PanGestureBuilder
  children?: ReactNode
}) {
  const dragRef = useRef<{
    active: boolean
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
      className="contents touch-none"
      onPointerDown={(e) => {
        if (!gesture.isEnabled) return
        e.currentTarget.setPointerCapture?.(e.pointerId)
        dragRef.current = {
          active: true,
          startX: e.clientX,
          startY: e.clientY,
          lastX: e.clientX,
          lastY: e.clientY,
          lastTime: performance.now(),
        }
        const ev = buildEvent(e)
        gesture.beginHandler?.(ev)
        gesture.startHandler?.(ev)
      }}
      onPointerMove={(e) => {
        if (!gesture.isEnabled || !dragRef.current?.active) return
        const ev = buildEvent(e)
        dragRef.current.lastX = e.clientX
        dragRef.current.lastY = e.clientY
        dragRef.current.lastTime = performance.now()
        gesture.updateHandler?.(ev)
      }}
      onPointerUp={(e) => {
        if (!dragRef.current?.active) return
        const ev = buildEvent(e)
        dragRef.current.active = false
        gesture.endHandler?.(ev)
        gesture.finalizeHandler?.(ev)
      }}
      onPointerCancel={(e) => {
        if (!dragRef.current?.active) return
        const ev = buildEvent(e)
        dragRef.current.active = false
        gesture.finalizeHandler?.(ev)
      }}
    >
      {children}
    </div>
  )
}

export function GestureHandlerRootView({ className, ...props }: ViewProps) {
  return <View className={className ? `flex-1 ${className}` : 'flex-1'} {...props} />
}
