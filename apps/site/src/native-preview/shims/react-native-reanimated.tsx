import { useEffect, useRef, useState, type ComponentType } from 'react'
import { Text, toCssStyle, View, type TextProps, type ViewProps, type ViewStyle } from './react-native'

type Listener = () => void

export interface WithSpringConfig {
  damping?: number
  mass?: number
  stiffness?: number
  overshootClamping?: boolean
  restDisplacementThreshold?: number
  restSpeedThreshold?: number
  velocity?: number
}

export interface WithTimingConfig {
  duration?: number
  easing?: (value: number) => number
}

type AnimationDescriptor =
  | {
      __umiAnim: 'spring'
      toValue: number
      config?: WithSpringConfig
      callback?: (finished?: boolean) => void
    }
  | {
      __umiAnim: 'timing'
      toValue: number
      config?: WithTimingConfig
      callback?: (finished?: boolean) => void
    }
  | {
      __umiAnim: 'repeat'
      animation: AnimationDescriptor | number
      numberOfReps: number
      reverse: boolean
    }
  | {
      __umiAnim: 'sequence'
      steps: Array<AnimationDescriptor | number>
    }

function isAnimationDescriptor(value: unknown): value is AnimationDescriptor {
  return typeof value === 'object' && value !== null && '__umiAnim' in value
}

interface SharedValueInternal<T> {
  value: T
  _version: number
  _listeners: Set<Listener>
  _cancel: () => void
}

let activeTracker: Set<SharedValueInternal<unknown>> | null = null

export interface SharedValue<T = number> {
  value: T
}

function runSpring(
  getCurrent: () => number,
  setCurrent: (v: number) => void,
  toValue: number,
  config: WithSpringConfig | undefined,
  onComplete: (finished: boolean) => void,
): () => void {
  const stiffness = config?.stiffness ?? 260
  const damping = config?.damping ?? 24
  const mass = config?.mass ?? 1
  const restDisp = config?.restDisplacementThreshold ?? 0.002
  const restSpeed = config?.restSpeedThreshold ?? 0.005

  let pos = getCurrent()
  let vel = config?.velocity ?? 0
  if (Math.abs(toValue - pos) <= restDisp && Math.abs(vel) <= restSpeed) {
    setCurrent(toValue)
    onComplete(true)
    return () => {}
  }

  let rafId = 0
  let lastTime = performance.now()
  let cancelled = false

  const tick = (now: number) => {
    if (cancelled) return
    const dt = Math.min((now - lastTime) / 1000, 0.032)
    lastTime = now

    // Sub-step integration for numerical stability with stiff springs
    const subSteps = 2
    const stepDt = dt / subSteps
    for (let i = 0; i < subSteps; i++) {
      const force = -stiffness * (pos - toValue) - damping * vel
      const accel = force / mass
      vel += accel * stepDt
      pos += vel * stepDt
      if (config?.overshootClamping) {
        if ((vel > 0 && pos > toValue) || (vel < 0 && pos < toValue)) {
          pos = toValue
          vel = 0
          break
        }
      }
    }

    if (Math.abs(toValue - pos) <= restDisp && Math.abs(vel) <= restSpeed) {
      setCurrent(toValue)
      onComplete(true)
      return
    }

    setCurrent(pos)
    rafId = requestAnimationFrame(tick)
  }

  rafId = requestAnimationFrame(tick)
  return () => {
    if (!cancelled) {
      cancelled = true
      cancelAnimationFrame(rafId)
      onComplete(false)
    }
  }
}

function runTiming(
  getCurrent: () => number,
  setCurrent: (v: number) => void,
  toValue: number,
  config: WithTimingConfig | undefined,
  onComplete: (finished: boolean) => void,
): () => void {
  const duration = config?.duration ?? 220
  const easing = config?.easing ?? Easing.ease
  const from = getCurrent()

  if (duration <= 0 || Object.is(from, toValue)) {
    setCurrent(toValue)
    onComplete(true)
    return () => {}
  }

  let rafId = 0
  const startTime = performance.now()
  let cancelled = false

  const tick = (now: number) => {
    if (cancelled) return
    const elapsed = now - startTime
    const progress = Math.min(Math.max(elapsed / duration, 0), 1)
    const eased = easing(progress)
    setCurrent(from + (toValue - from) * eased)
    if (progress >= 1) {
      setCurrent(toValue)
      onComplete(true)
      return
    }
    rafId = requestAnimationFrame(tick)
  }

  rafId = requestAnimationFrame(tick)
  return () => {
    if (!cancelled) {
      cancelled = true
      cancelAnimationFrame(rafId)
      onComplete(false)
    }
  }
}

function runDescriptor(
  descriptor: AnimationDescriptor | number,
  getCurrent: () => number,
  setCurrent: (v: number) => void,
  onDone: (finished: boolean) => void,
): () => void {
  if (typeof descriptor === 'number') {
    setCurrent(descriptor)
    onDone(true)
    return () => {}
  }
  if (descriptor.__umiAnim === 'spring') {
    return runSpring(getCurrent, setCurrent, descriptor.toValue, descriptor.config, (finished) => {
      descriptor.callback?.(finished)
      onDone(finished)
    })
  }
  if (descriptor.__umiAnim === 'timing') {
    return runTiming(getCurrent, setCurrent, descriptor.toValue, descriptor.config, (finished) => {
      descriptor.callback?.(finished)
      onDone(finished)
    })
  }
  if (descriptor.__umiAnim === 'sequence') {
    let cancelCurrent = () => {}
    let cancelled = false
    let index = 0
    const nextStep = () => {
      if (cancelled) return
      if (index >= descriptor.steps.length) {
        onDone(true)
        return
      }
      const step = descriptor.steps[index++]
      cancelCurrent = runDescriptor(step, getCurrent, setCurrent, (finished) => {
        if (!finished || cancelled) return
        nextStep()
      })
    }
    nextStep()
    return () => {
      cancelled = true
      cancelCurrent()
    }
  }
  // repeat
  let cancelCurrent = () => {}
  let cancelled = false
  let count = 0
  const origin = getCurrent()
  const maxReps = descriptor.numberOfReps
  const runOnce = (goingForward: boolean) => {
    if (cancelled) return
    if (maxReps >= 0 && count >= maxReps) {
      onDone(true)
      return
    }
    if (!descriptor.reverse && count > 0) {
      setCurrent(origin)
    }
    let inner = descriptor.animation
    if (!goingForward && typeof inner !== 'number' && inner.__umiAnim === 'timing') {
      inner = { ...inner, toValue: origin }
    } else if (!goingForward && typeof inner !== 'number' && inner.__umiAnim === 'spring') {
      inner = { ...inner, toValue: origin }
    }
    count += 1
    cancelCurrent = runDescriptor(inner, getCurrent, setCurrent, (finished) => {
      if (!finished || cancelled) return
      runOnce(descriptor.reverse ? !goingForward : true)
    })
  }
  runOnce(true)
  return () => {
    cancelled = true
    cancelCurrent()
  }
}

export function useSharedValue<T>(initialValue: T): SharedValue<T> {
  const ref = useRef<SharedValueInternal<T> | null>(null)
  if (!ref.current) {
    let internalValue = initialValue
    let activeCancel: (() => void) | null = null
    const listeners = new Set<Listener>()

    const commit = (next: T) => {
      if (Object.is(internalValue, next)) return
      internalValue = next
      box._version += 1
      for (const listener of listeners) {
        listener()
      }
    }

    const cancel = () => {
      if (activeCancel) {
        const fn = activeCancel
        activeCancel = null
        fn()
      }
    }

    const box: SharedValueInternal<T> = {
      _version: 0,
      _listeners: listeners,
      _cancel: cancel,
      get value() {
        if (activeTracker) {
          activeTracker.add(box as SharedValueInternal<unknown>)
        }
        return internalValue
      },
      set value(next: T) {
        cancel()
        if (isAnimationDescriptor(next) && typeof internalValue === 'number') {
          activeCancel = runDescriptor(
            next,
            () => internalValue as unknown as number,
            (v) => commit(v as unknown as T),
            () => {
              activeCancel = null
            },
          )
          return
        }
        commit(next)
      },
    }
    ref.current = box
  }

  useEffect(() => {
    const box = ref.current
    return () => {
      box?._cancel()
    }
  }, [])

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
  try {
    computed = updater()
  } finally {
    activeTracker = prevTracker
  }

  // Capture versions at render time so we catch mutations made by earlier sibling useEffects on mount
  const renderVersions = new Map<SharedValueInternal<unknown>, number>()
  for (const item of tracked) {
    renderVersions.set(item, item._version)
  }

  useEffect(() => {
    const notify = () => bump((n) => n + 1)
    let missedUpdate = false
    for (const [item, ver] of renderVersions) {
      item._listeners.add(notify)
      if (item._version !== ver) {
        missedUpdate = true
      }
    }
    if (missedUpdate) {
      notify()
    }
    return () => {
      for (const item of renderVersions.keys()) {
        item._listeners.delete(notify)
      }
    }
  })

  return computed
}

export function withSpring<T>(
  toValue: T,
  config?: WithSpringConfig,
  callback?: (finished?: boolean) => void,
): T {
  if (typeof toValue !== 'number') {
    if (callback) queueMicrotask(() => callback(true))
    return toValue
  }
  return {
    __umiAnim: 'spring',
    toValue,
    config,
    callback,
  } as unknown as T
}

export function withTiming<T>(
  toValue: T,
  config?: WithTimingConfig,
  callback?: (finished?: boolean) => void,
): T {
  if (typeof toValue !== 'number') {
    if (callback) queueMicrotask(() => callback(true))
    return toValue
  }
  return {
    __umiAnim: 'timing',
    toValue,
    config,
    callback,
  } as unknown as T
}

export function withRepeat<T>(animation: T, numberOfReps = 2, reverse = false): T {
  return {
    __umiAnim: 'repeat',
    animation: animation as unknown as AnimationDescriptor | number,
    numberOfReps,
    reverse,
  } as unknown as T
}

export function withSequence<T>(...animations: T[]): T {
  return {
    __umiAnim: 'sequence',
    steps: animations as unknown as Array<AnimationDescriptor | number>,
  } as unknown as T
}

export function cancelAnimation<T>(sharedValue: SharedValue<T>): void {
  const internal = sharedValue as unknown as SharedValueInternal<T>
  internal._cancel()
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
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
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
  ease: (v: number) => (v < 0.5 ? 2 * v * v : 1 - (-2 * v + 2) ** 2 / 2),
  inOut: (e: (v: number) => number) => (v: number) =>
    v < 0.5 ? e(v * 2) / 2 : 1 - e((1 - v) * 2) / 2,
  out: (e: (v: number) => number) => (v: number) => 1 - e(1 - v),
  cubic: (v: number) => v * v * v,
  quad: (v: number) => v * v,
}

function AnimatedView({ style, ...props }: ViewProps) {
  return <View {...props} style={toCssStyle(style) as unknown as ViewStyle} />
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
