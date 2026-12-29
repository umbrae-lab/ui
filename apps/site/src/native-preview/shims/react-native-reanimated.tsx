import {
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type CSSProperties,
} from 'react'
import { Text, toCssStyle, View, type TextProps, type ViewProps, type ViewStyle } from './react-native'

type Listener = () => void

interface SharedValueInternal<T> {
  value: T
  _listeners: Set<Listener>
  _loop?: 'spin' | 'pulse' | null
}

let activeTracker: Set<SharedValueInternal<unknown>> | null = null

export interface SharedValue<T = number> {
  value: T
}

interface LoopMarker<T> {
  __umiLoop: 'spin' | 'pulse'
  target: T
}

function isLoopMarker<T>(value: unknown): value is LoopMarker<T> {
  return typeof value === 'object' && value !== null && '__umiLoop' in value
}

export function useSharedValue<T>(initialValue: T): SharedValue<T> {
  const ref = useRef<SharedValueInternal<T> | null>(null)
  if (!ref.current) {
    let internalValue = initialValue
    const listeners = new Set<Listener>()
    const box: SharedValueInternal<T> = {
      _listeners: listeners,
      _loop: null,
      get value() {
        if (activeTracker) {
          activeTracker.add(box as SharedValueInternal<unknown>)
        }
        return internalValue
      },
      set value(next: T) {
        let nextLoop: 'spin' | 'pulse' | null = null
        let nextValue: T = next
        if (isLoopMarker<T>(next)) {
          nextLoop = next.__umiLoop
          nextValue = next.target
        }
        if (Object.is(internalValue, nextValue) && box._loop === nextLoop) {
          return
        }
        box._loop = nextLoop
        internalValue = nextValue
        for (const listener of listeners) {
          listener()
        }
      },
    }
    ref.current = box
  }
  return ref.current
}

export function useAnimatedStyle<T extends ViewStyle>(
  updater: () => T,
  dependencies?: readonly unknown[],
): T {
  const [, bump] = useState(0)
  const depsRef = useRef(dependencies)
  depsRef.current = dependencies

  const tracked = new Set<SharedValueInternal<unknown>>()
  const prevTracker = activeTracker
  activeTracker = tracked
  let computed: T
  let detectedLoop: 'spin' | 'pulse' | null = null
  try {
    computed = updater()
    for (const item of tracked) {
      if (item._loop) detectedLoop = item._loop
    }
  } finally {
    activeTracker = prevTracker
  }

  useEffect(() => {
    const notify = () => bump((n) => n + 1)
    for (const item of tracked) {
      item._listeners.add(notify)
    }
    return () => {
      for (const item of tracked) {
        item._listeners.delete(notify)
      }
    }
  })

  if (detectedLoop) {
    return {
      ...computed,
      __umiLoop: detectedLoop,
    }
  }
  return computed
}

export function withSpring<T>(
  toValue: T,
  _config?: Record<string, unknown>,
  callback?: (finished?: boolean) => void,
): T {
  if (callback) queueMicrotask(() => callback(true))
  return toValue
}

export function withTiming<T>(
  toValue: T,
  _config?: Record<string, unknown>,
  callback?: (finished?: boolean) => void,
): T {
  if (callback) queueMicrotask(() => callback(true))
  return toValue
}

export function withRepeat<T>(animation: T, numberOfReps?: number, reverse?: boolean): T {
  if (numberOfReps === -1) {
    const loopType: 'spin' | 'pulse' =
      typeof animation === 'number' && animation >= 180 && !reverse ? 'spin' : 'pulse'
    return { __umiLoop: loopType, target: animation } as unknown as T
  }
  return animation
}

export function withSequence<T>(...animations: T[]): T {
  return animations[animations.length - 1] as T
}

export function cancelAnimation<T>(sharedValue: SharedValue<T>): void {
  const internal = sharedValue as unknown as SharedValueInternal<T>
  internal._loop = null
}

export function interpolate(
  value: number,
  inputRange: readonly number[],
  outputRange: readonly number[],
  extrapolate: 'clamp' | 'extend' | 'identity' = 'extend',
): number {
  if (inputRange.length < 2 || outputRange.length < 2) return outputRange[0] ?? 0
  const minIn = inputRange[0]
  const maxIn = inputRange[inputRange.length - 1]
  const v = extrapolate === 'clamp' ? Math.min(Math.max(value, minIn), maxIn) : value
  for (let i = 0; i < inputRange.length - 1; i++) {
    const x0 = inputRange[i]
    const x1 = inputRange[i + 1]
    if (v <= x1 || i === inputRange.length - 2) {
      const t = x1 === x0 ? 0 : (v - x0) / (x1 - x0)
      return outputRange[i] + t * (outputRange[i + 1] - outputRange[i])
    }
  }
  return outputRange[outputRange.length - 1]
}

function parseHexColor(color: string): [number, number, number] | null {
  const hex = color.trim().replace(/^#/, '')
  if (hex.length === 3) {
    return [
      Number.parseInt(hex[0] + hex[0], 16),
      Number.parseInt(hex[1] + hex[1], 16),
      Number.parseInt(hex[2] + hex[2], 16),
    ]
  }
  if (hex.length === 6) {
    return [
      Number.parseInt(hex.slice(0, 2), 16),
      Number.parseInt(hex.slice(2, 4), 16),
      Number.parseInt(hex.slice(4, 6), 16),
    ]
  }
  return null
}

export function interpolateColor(
  value: number,
  inputRange: readonly number[],
  outputRange: readonly string[],
): string {
  if (outputRange.length === 0) return 'transparent'
  if (outputRange.length === 1) return outputRange[0]
  const t = Math.min(
    Math.max(
      inputRange[1] === inputRange[0] ? 0 : (value - inputRange[0]) / (inputRange[1] - inputRange[0]),
      0,
    ),
    1,
  )
  if (t <= 0) return outputRange[0]
  if (t >= 1) return outputRange[outputRange.length - 1]
  const c0 = parseHexColor(outputRange[0])
  const c1 = parseHexColor(outputRange[outputRange.length - 1])
  if (!c0 || !c1) return t >= 0.5 ? outputRange[outputRange.length - 1] : outputRange[0]
  const r = Math.round(c0[0] + (c1[0] - c0[0]) * t)
  const g = Math.round(c0[1] + (c1[1] - c0[1]) * t)
  const b = Math.round(c0[2] + (c1[2] - c0[2]) * t)
  return `rgb(${r}, ${g}, ${b})`
}

export function runOnJS<Args extends readonly unknown[], R>(
  fn: (...args: Args) => R,
): (...args: Args) => void {
  return (...args: Args) => {
    fn(...args)
  }
}

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => setReduced(media.matches)
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])
  return reduced
}

export const Easing = {
  linear: (v: number) => v,
  ease: (v: number) => v,
  inOut: (e: (v: number) => number) => e,
  out: (e: (v: number) => number) => e,
  cubic: (v: number) => v * v * v,
  quad: (v: number) => v * v,
}

function extractLoop(style: unknown): 'spin' | 'pulse' | null {
  if (!style) return null
  if (Array.isArray(style)) {
    for (const item of style) {
      const found = extractLoop(item)
      if (found) return found
    }
    return null
  }
  if (typeof style === 'object' && '__umiLoop' in (style as Record<string, unknown>)) {
    return (style as { __umiLoop?: 'spin' | 'pulse' }).__umiLoop ?? null
  }
  return null
}

function AnimatedView({ className, style, ...props }: ViewProps) {
  const loop = extractLoop(style)
  const transitionClass =
    loop === 'spin'
      ? 'animate-spin'
      : loop === 'pulse'
        ? 'animate-pulse'
        : 'motion-safe:transition-[transform,opacity,background-color,width,height,border-color] motion-safe:duration-200 motion-safe:ease-out'
  const css = toCssStyle(style) as CSSProperties & { __umiLoop?: unknown }
  delete css.__umiLoop
  return (
    <View
      {...props}
      className={className ? `${transitionClass} ${className}` : transitionClass}
      style={css as unknown as ViewStyle}
    />
  )
}

function AnimatedText(props: TextProps) {
  return <Text {...props} />
}

const Animated = {
  View: AnimatedView,
  Text: AnimatedText,
  createAnimatedComponent<P extends object>(component: ComponentType<P>): ComponentType<P> {
    return component
  },
}

export default Animated
