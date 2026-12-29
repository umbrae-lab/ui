import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import {
  type LayoutChangeEvent,
  Pressable,
  type StyleProp,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Svg, { Circle } from 'react-native-svg'
import { cn } from '../lib/cn'
import {
  AlertCircleIcon,
  AlertTriangleIcon,
  CheckIcon,
  CloseIcon,
  InfoIcon,
} from '../primitives/icons'
import { Portal } from '../primitives/portal'
import { PressableFeedback } from '../primitives/pressable-feedback'
import { useAnimationEnabled, useUmiTheme } from '../provider/umi-native-provider'
import { radiusTokens, springConfigs } from '../theme/tokens'
import { Spinner } from './spinner'

export type ToastPlacement = 'top' | 'bottom'
export type ToastVariant = 'info' | 'success' | 'warning' | 'error'

export interface ToastAction {
  label: string
  onPress: () => void
}

export interface ToastOptions {
  /** 可选自定义 ID，可用于后续定点关闭或更新。 */
  id?: string
  /** 通知标题。 */
  title: string
  /** 通知正文或自定义节点。 */
  description?: ReactNode
  /** 通知语义类型，默认 `'info'`。 */
  variant?: ToastVariant
  /** 自动关闭毫秒数，`0` 表示不自动关闭；省略时沿用 `ToastProvider.duration`。 */
  duration?: number
  /** 可选右侧操作按钮。 */
  action?: ToastAction
  /** 是否允许滑动或点击关闭按钮消失，默认 `true`。 */
  dismissible?: boolean
  /** 关闭回调。 */
  onDismiss?: () => void
}

export type ToastInput = string | ToastOptions

export interface ToastPromiseMessages<T> {
  loading: ToastInput
  success: ToastInput | ((value: T) => ToastInput)
  error: ToastInput | ((error: unknown) => ToastInput)
}

export interface ToastHandle {
  (options: ToastInput): string
  dismiss: (id?: string) => void
  promise: <T>(task: Promise<T>, messages: ToastPromiseMessages<T>) => Promise<T>
}

export interface ToastProviderProps {
  children: ReactNode
  /** 提示框弹出位置，默认 `'bottom'`。 */
  placement?: ToastPlacement
  /** 是否始终展开堆叠，默认 `false`；折叠态点击卡片可展开并暂停倒计时。 */
  isExpanded?: boolean
  /** 同时保留的最大通知数量，默认 `3`（与 Web 端 `maxVisibleToasts` 对齐）。 */
  maxVisibleToasts?: number
  /** `maxVisibleToasts` 的兼容别名，默认 `3`。 */
  maxVisible?: number
  /** 默认自动关闭时长（毫秒），`0` 表示手动关闭，默认 `3500`。 */
  duration?: number
  /** 距离安全区边缘的额外间距（px），默认 `12`。 */
  offset?: number
  /** 单独关闭通知进出场及手势动画。 */
  disableAnimation?: boolean
}

export interface ToastProps {
  title: string
  description?: ReactNode
  variant?: ToastVariant
  /** 展示加载态图标（用于 `toast.promise` 的加载阶段）。 */
  loading?: boolean
  /** 倒计时总时长（毫秒），大于 `0` 且非加载态时显示图标外圈环形倒计时。 */
  duration?: number
  /** 是否暂停倒计时环。 */
  paused?: boolean
  /** 倒计时重置标识（用于同 ID 更新或 Promise 状态切换时重置环形进度）。 */
  countdownKey?: string | number
  action?: ToastAction
  dismissible?: boolean
  onDismiss?: () => void
  placement?: ToastPlacement
  disableAnimation?: boolean
  /** 内部驱动退场动画的标志位。 */
  exiting?: boolean
  /** 堆叠深度，`0` 表示最前方的最新通知。 */
  depth?: number
  /** 当前堆叠是否处于展开态。 */
  expanded?: boolean
  /** 折叠态参考高度（最前方卡片高度），用于裁切后方卡片避免溢出。 */
  collapsedHeight?: number
  /** 堆叠垂直位移目标值（px）。 */
  stackOffsetY?: number
  /** 是否允许点击卡片主体切换展开/折叠。 */
  canToggleExpand?: boolean
  /** 点击卡片主体时的回调。 */
  onPressCard?: () => void
  /** 测量卡片自然高度回调。 */
  onMeasureHeight?: (height: number) => void
  /** 拖拽状态变更回调，用于在拖动期间暂停倒计时。 */
  onDragStateChange?: (dragging: boolean) => void
  className?: string
  style?: StyleProp<ViewStyle>
}

interface ToastRecord {
  id: string
  title: string
  description?: ReactNode
  variant: ToastVariant
  loading: boolean
  duration?: number
  action?: ToastAction
  dismissible: boolean
  onDismiss?: () => void
  exiting: boolean
}

const ToastContext = createContext<ToastHandle | null>(null)

export function useToast(): ToastHandle {
  const ctx = useContext(ToastContext)
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider')
  }
  return ctx
}

function normalizeToastInput(input: ToastInput): ToastOptions {
  return typeof input === 'string' ? { title: input } : input
}

const EXIT_DURATION = 165
const SWIPE_X_THRESHOLD = 72
const SWIPE_Y_THRESHOLD = 46
const DEFAULT_TOAST_HEIGHT = 68
const STACK_GAP = 12
const PEEK_GAP = 12
const RING_RADIUS = 20
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS

export function ToastProvider({
  children,
  placement = 'bottom',
  isExpanded = false,
  maxVisibleToasts,
  maxVisible,
  duration = 3500,
  offset = 12,
  disableAnimation = false,
}: ToastProviderProps) {
  const insets = useSafeAreaInsets()
  const animationsEnabled = useAnimationEnabled(disableAnimation)
  const [items, setItems] = useState<ToastRecord[]>([])
  const [heights, setHeights] = useState<Record<string, number>>({})
  const [userExpanded, setUserExpanded] = useState(false)
  const [draggingCount, setDraggingCount] = useState(0)
  const sequenceRef = useRef(0)
  const removalTimersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map())

  const visibleLimit = Math.max(1, maxVisibleToasts ?? maxVisible ?? 3)

  useEffect(() => {
    if (items.length <= 1 && userExpanded) {
      setUserExpanded(false)
    }
  }, [items.length, userExpanded])

  const handleMeasureHeight = useCallback((id: string, height: number) => {
    const rounded = Math.ceil(height)
    if (rounded <= 0) return
    setHeights((prev) => (prev[id] === rounded ? prev : { ...prev, [id]: rounded }))
  }, [])

  const handleDragStateChange = useCallback((dragging: boolean) => {
    setDraggingCount((count) => Math.max(0, count + (dragging ? 1 : -1)))
  }, [])

  const removeImmediately = useCallback((id: string) => {
    const existingTimer = removalTimersRef.current.get(id)
    if (existingTimer !== undefined) {
      clearTimeout(existingTimer)
      removalTimersRef.current.delete(id)
    }
    setItems((prev) => {
      const target = prev.find((item) => item.id === id)
      if (!target) return prev
      target.onDismiss?.()
      return prev.filter((item) => item.id !== id)
    })
    setHeights((prev) => {
      if (!(id in prev)) return prev
      const next = { ...prev }
      delete next[id]
      return next
    })
  }, [])

  const dismiss = useCallback(
    (id?: string) => {
      if (id === undefined) {
        if (!animationsEnabled) {
          setItems((prev) => {
            for (const item of prev) {
              item.onDismiss?.()
            }
            return []
          })
          setHeights({})
          return
        }
        setItems((prev) => {
          for (const item of prev) {
            if (!removalTimersRef.current.has(item.id)) {
              const timer = setTimeout(() => removeImmediately(item.id), EXIT_DURATION + 15)
              removalTimersRef.current.set(item.id, timer)
            }
          }
          return prev.map((item) => (item.exiting ? item : { ...item, exiting: true }))
        })
        return
      }

      if (!animationsEnabled) {
        removeImmediately(id)
        return
      }

      setItems((prev) => {
        const exists = prev.some((item) => item.id === id)
        if (!exists) return prev
        if (!removalTimersRef.current.has(id)) {
          const timer = setTimeout(() => removeImmediately(id), EXIT_DURATION + 15)
          removalTimersRef.current.set(id, timer)
        }
        return prev.map((item) => (item.id === id ? { ...item, exiting: true } : item))
      })
    },
    [animationsEnabled, removeImmediately],
  )

  useEffect(() => {
    const timers = removalTimersRef.current
    return () => {
      for (const timer of timers.values()) {
        clearTimeout(timer)
      }
      timers.clear()
    }
  }, [])

  const handle = useMemo<ToastHandle>(() => {
    const createRecord = (
      input: ToastInput,
      overrides?: Partial<Pick<ToastRecord, 'variant' | 'loading'>>,
    ): ToastRecord => {
      const options = normalizeToastInput(input)
      const id = options.id ?? `umi-toast-${++sequenceRef.current}`
      return {
        id,
        title: options.title,
        description: options.description,
        variant: overrides?.variant ?? options.variant ?? 'info',
        loading: overrides?.loading ?? false,
        duration: options.duration,
        action: options.action,
        dismissible: options.dismissible ?? true,
        onDismiss: options.onDismiss,
        exiting: false,
      }
    }

    const show = (input: ToastInput): string => {
      const record = createRecord(input)
      setItems((prev) => {
        const filtered = prev.filter((item) => item.id !== record.id)
        return [...filtered, record].slice(-visibleLimit)
      })
      return record.id
    }

    const promise = <T,>(task: Promise<T>, messages: ToastPromiseMessages<T>): Promise<T> => {
      const loadingRecord = createRecord(messages.loading, { variant: 'info', loading: true })
      setItems((prev) =>
        [...prev.filter((item) => item.id !== loadingRecord.id), loadingRecord].slice(
          -visibleLimit,
        ),
      )

      const settle = (input: ToastInput, variant: 'success' | 'error') => {
        const settled = normalizeToastInput(input)
        setItems((prev) =>
          prev.map((item) =>
            item.id === loadingRecord.id
              ? {
                  ...item,
                  title: settled.title,
                  description: settled.description,
                  variant: settled.variant ?? variant,
                  loading: false,
                  duration: settled.duration,
                  action: settled.action,
                  dismissible: settled.dismissible ?? item.dismissible,
                  onDismiss: settled.onDismiss ?? item.onDismiss,
                }
              : item,
          ),
        )
      }

      task.then(
        (value) => {
          const next =
            typeof messages.success === 'function' ? messages.success(value) : messages.success
          settle(next, 'success')
        },
        (error: unknown) => {
          const next = typeof messages.error === 'function' ? messages.error(error) : messages.error
          settle(next, 'error')
        },
      )

      return task
    }

    return Object.assign(show, { dismiss, promise })
  }, [visibleLimit, dismiss])

  const effectiveExpanded = isExpanded || userExpanded
  const paused = (userExpanded && !isExpanded) || draggingCount > 0
  const canToggleExpand = !isExpanded && items.length > 1
  const frontItem = items[items.length - 1]
  const frontHeight = frontItem ? (heights[frontItem.id] ?? DEFAULT_TOAST_HEIGHT) : DEFAULT_TOAST_HEIGHT
  const collapsedHeight = Math.max(64, frontHeight)
  const sign = placement === 'top' ? 1 : -1

  const stackContainerHeight = useMemo(() => {
    if (items.length === 0) return 0
    if (!effectiveExpanded) {
      return collapsedHeight + Math.max(0, items.length - 1) * PEEK_GAP
    }
    const totalHeights = items.reduce(
      (sum, item) => sum + (heights[item.id] ?? DEFAULT_TOAST_HEIGHT),
      0,
    )
    return totalHeights + Math.max(0, items.length - 1) * STACK_GAP
  }, [items, effectiveExpanded, collapsedHeight, heights])

  const handleToggleExpand = useCallback(() => {
    if (!canToggleExpand) return
    setUserExpanded((prev) => !prev)
  }, [canToggleExpand])

  return (
    <ToastContext.Provider value={handle}>
      {children}
      {items.length > 0 ? (
        <Portal name="umi-native-toast-viewport">
          <View
            pointerEvents="box-none"
            style={[
              styles.viewport,
              placement === 'top'
                ? { top: insets.top + offset }
                : { bottom: insets.bottom + offset },
              {
                paddingLeft: Math.max(insets.left + 12, 16),
                paddingRight: Math.max(insets.right + 12, 16),
              },
            ]}
          >
            <View
              pointerEvents="box-none"
              className="w-full max-w-[416px] self-center"
              style={{ height: stackContainerHeight }}
            >
              {items.map((item, index) => {
                const depth = items.length - 1 - index
                const targetScale =
                  !effectiveExpanded && depth > 0 ? Math.max(0.75, 1 - depth * 0.05) : 1

                let stackOffsetY = 0
                if (effectiveExpanded) {
                  let distance = 0
                  for (let j = index + 1; j < items.length; j += 1) {
                    const frontNeighbor = items[j]
                    distance += (heights[frontNeighbor.id] ?? DEFAULT_TOAST_HEIGHT) + STACK_GAP
                  }
                  stackOffsetY = sign * distance
                } else if (depth > 0) {
                  const scaleCompensation = ((1 - targetScale) * collapsedHeight) / 2
                  stackOffsetY = sign * (depth * PEEK_GAP + scaleCompensation)
                }

                return (
                  <ToastEntry
                    key={item.id}
                    item={item}
                    depth={depth}
                    expanded={effectiveExpanded}
                    collapsedHeight={collapsedHeight}
                    stackOffsetY={stackOffsetY}
                    paused={paused}
                    canToggleExpand={canToggleExpand}
                    defaultDuration={duration}
                    placement={placement}
                    disableAnimation={disableAnimation}
                    onPressCard={handleToggleExpand}
                    onMeasureHeight={handleMeasureHeight}
                    onDragStateChange={handleDragStateChange}
                    onRequestDismiss={() => dismiss(item.id)}
                  />
                )
              })}
            </View>
          </View>
        </Portal>
      ) : null}
    </ToastContext.Provider>
  )
}

interface ToastEntryProps {
  item: ToastRecord
  depth: number
  expanded: boolean
  collapsedHeight: number
  stackOffsetY: number
  paused: boolean
  canToggleExpand: boolean
  defaultDuration: number
  placement: ToastPlacement
  disableAnimation: boolean
  onPressCard: () => void
  onMeasureHeight: (id: string, height: number) => void
  onDragStateChange: (dragging: boolean) => void
  onRequestDismiss: () => void
}

function ToastEntry({
  item,
  depth,
  expanded,
  collapsedHeight,
  stackOffsetY,
  paused,
  canToggleExpand,
  defaultDuration,
  placement,
  disableAnimation,
  onPressCard,
  onMeasureHeight,
  onDragStateChange,
  onRequestDismiss,
}: ToastEntryProps) {
  const effectiveDuration = item.loading ? 0 : (item.duration ?? defaultDuration)
  const countdownKey = `${item.id}|${item.variant}|${item.title}|${item.loading}|${effectiveDuration}`

  const remainingRef = useRef(effectiveDuration)
  const lastKeyRef = useRef(countdownKey)
  const startedAtRef = useRef<number | null>(null)
  const dismissRef = useRef(onRequestDismiss)
  dismissRef.current = onRequestDismiss

  useEffect(() => {
    if (lastKeyRef.current !== countdownKey) {
      lastKeyRef.current = countdownKey
      remainingRef.current = effectiveDuration
    }
    if (item.exiting || effectiveDuration <= 0 || paused) return

    const delay = Math.max(0, remainingRef.current)
    const start = Date.now()
    startedAtRef.current = start

    const timer = setTimeout(() => {
      remainingRef.current = 0
      startedAtRef.current = null
      dismissRef.current()
    }, delay)

    return () => {
      clearTimeout(timer)
      if (startedAtRef.current !== null) {
        const elapsed = Date.now() - startedAtRef.current
        remainingRef.current = Math.max(0, remainingRef.current - elapsed)
        startedAtRef.current = null
      }
    }
  }, [item.exiting, effectiveDuration, paused, countdownKey])

  const handleMeasure = useCallback(
    (height: number) => {
      onMeasureHeight(item.id, height)
    },
    [item.id, onMeasureHeight],
  )

  return (
    <Toast
      title={item.title}
      description={item.description}
      variant={item.variant}
      loading={item.loading}
      duration={effectiveDuration}
      paused={paused}
      countdownKey={countdownKey}
      action={item.action}
      dismissible={item.dismissible}
      placement={placement}
      disableAnimation={disableAnimation}
      exiting={item.exiting}
      depth={depth}
      expanded={expanded}
      collapsedHeight={collapsedHeight}
      stackOffsetY={stackOffsetY}
      canToggleExpand={canToggleExpand}
      onPressCard={onPressCard}
      onMeasureHeight={handleMeasure}
      onDragStateChange={onDragStateChange}
      onDismiss={onRequestDismiss}
      style={[
        styles.stackedSlot,
        placement === 'top' ? styles.anchorTop : styles.anchorBottom,
        { zIndex: 30 - depth },
      ]}
    />
  )
}

export function Toast({
  title,
  description,
  variant = 'info',
  loading = false,
  duration = 0,
  paused = false,
  countdownKey,
  action,
  dismissible = true,
  onDismiss,
  placement = 'bottom',
  disableAnimation = false,
  exiting = false,
  depth = 0,
  expanded = true,
  collapsedHeight,
  stackOffsetY = 0,
  canToggleExpand = false,
  onPressCard,
  onMeasureHeight,
  onDragStateChange,
  className,
  style,
}: ToastProps) {
  const { colors, isDark } = useUmiTheme()
  const animationsEnabled = useAnimationEnabled(disableAnimation)
  const enterOffset = placement === 'top' ? -16 : 16

  const isCollapsedBack = !expanded && depth > 0
  const targetScale = isCollapsedBack ? Math.max(0.75, 1 - depth * 0.05) : 1

  const enterProgress = useSharedValue(animationsEnabled ? 0 : 1)
  const stackY = useSharedValue(stackOffsetY)
  const stackScale = useSharedValue(targetScale)
  const innerOpacity = useSharedValue(isCollapsedBack ? 0 : 1)
  const dragX = useSharedValue(0)
  const dragY = useSharedValue(0)

  const isDraggingRef = useRef(false)
  const onDragStateChangeRef = useRef(onDragStateChange)
  onDragStateChangeRef.current = onDragStateChange

  const notifyDragging = useCallback((next: boolean) => {
    if (isDraggingRef.current === next) return
    isDraggingRef.current = next
    onDragStateChangeRef.current?.(next)
  }, [])

  useEffect(() => {
    return () => {
      if (isDraggingRef.current) {
        isDraggingRef.current = false
        onDragStateChangeRef.current?.(false)
      }
    }
  }, [])

  useEffect(() => {
    if (exiting) {
      if (animationsEnabled) {
        enterProgress.value = withTiming(0, {
          duration: EXIT_DURATION,
          easing: Easing.out(Easing.cubic),
        })
      } else {
        enterProgress.value = 0
      }
      return
    }
    enterProgress.value = animationsEnabled ? withSpring(1, springConfigs.snappy) : 1
  }, [exiting, animationsEnabled, enterProgress])

  useEffect(() => {
    stackY.value = animationsEnabled ? withSpring(stackOffsetY, springConfigs.snappy) : stackOffsetY
  }, [stackOffsetY, animationsEnabled, stackY])

  useEffect(() => {
    stackScale.value = animationsEnabled
      ? withSpring(targetScale, springConfigs.snappy)
      : targetScale
  }, [targetScale, animationsEnabled, stackScale])

  useEffect(() => {
    const nextOpacity = isCollapsedBack ? 0 : 1
    innerOpacity.value = animationsEnabled
      ? withTiming(nextOpacity, { duration: 150 })
      : nextOpacity
  }, [isCollapsedBack, animationsEnabled, innerOpacity])

  const panGesture = useMemo(
    () =>
      Gesture.Pan()
        .enabled(dismissible && !exiting && !isCollapsedBack)
        .minDistance(6)
        .runOnJS(true)
        .onStart(() => {
          notifyDragging(true)
        })
        .onUpdate((event) => {
          dragX.value = event.translationX
          const allowVertical =
            placement === 'top' ? event.translationY < 0 : event.translationY > 0
          dragY.value = allowVertical ? event.translationY : event.translationY * 0.18
        })
        .onEnd((event) => {
          const swipedHorizontally =
            Math.abs(event.translationX) > SWIPE_X_THRESHOLD || Math.abs(event.velocityX) > 550
          const swipedVertically =
            placement === 'top'
              ? event.translationY < -SWIPE_Y_THRESHOLD || event.velocityY < -500
              : event.translationY > SWIPE_Y_THRESHOLD || event.velocityY > 500

          if (swipedHorizontally || swipedVertically) {
            if (animationsEnabled) {
              if (swipedHorizontally) {
                const targetX = event.translationX >= 0 ? 320 : -320
                dragX.value = withTiming(targetX, { duration: EXIT_DURATION })
              } else {
                const targetY = placement === 'top' ? -120 : 120
                dragY.value = withTiming(targetY, { duration: EXIT_DURATION })
              }
            }
            onDismiss?.()
          } else if (animationsEnabled) {
            dragX.value = withSpring(0, springConfigs.snappy)
            dragY.value = withSpring(0, springConfigs.snappy)
          } else {
            dragX.value = 0
            dragY.value = 0
          }
        })
        .onFinalize(() => {
          notifyDragging(false)
        }),
    [
      dismissible,
      exiting,
      isCollapsedBack,
      placement,
      animationsEnabled,
      onDismiss,
      notifyDragging,
      dragX,
      dragY,
    ],
  )

  const outerAnimatedStyle = useAnimatedStyle(() => {
    const dragFade = Math.max(0.25, 1 - Math.abs(dragX.value) / 220)
    return {
      opacity: interpolate(enterProgress.value, [0, 1], [0, 1]) * dragFade,
      transform: [
        { translateX: dragX.value },
        {
          translateY:
            stackY.value + interpolate(enterProgress.value, [0, 1], [enterOffset, 0]) + dragY.value,
        },
        { scale: stackScale.value * interpolate(enterProgress.value, [0, 1], [0.96, 1]) },
      ],
    }
  }, [enterOffset])

  const contentAnimatedStyle = useAnimatedStyle(() => ({
    opacity: innerOpacity.value,
  }))

  const handleContentLayout = useCallback(
    (event: LayoutChangeEvent) => {
      const measured = Math.ceil(event.nativeEvent.layout.height)
      if (measured <= 0) return
      // Add 2px for the outer 1px top+bottom border so stack spacing matches the full card box
      onMeasureHeight?.(measured + 2)
    },
    [onMeasureHeight],
  )

  const tone = getToastTone(variant, loading, colors)
  const showCountdown = !loading && duration > 0 && animationsEnabled
  const clampedCardHeight =
    isCollapsedBack && collapsedHeight !== undefined ? collapsedHeight : undefined
  const clampedClipHeight =
    clampedCardHeight !== undefined ? Math.max(0, clampedCardHeight - 2) : undefined

  const innerContent = (
    <View style={[styles.cardClip, clampedClipHeight !== undefined ? { height: clampedClipHeight } : undefined]}>
      <Animated.View
        onLayout={handleContentLayout}
        className="min-h-16 shrink-0 flex-row items-start gap-3.5 py-4 pl-5 pr-3"
        style={contentAnimatedStyle}
      >
        <View
          className="relative h-9 w-9 shrink-0 items-center justify-center rounded-full"
          style={{ backgroundColor: tone.backgroundColor }}
        >
          {renderToastIcon(variant, loading, tone.iconColor)}
          {showCountdown ? (
            <ToastCountdownRing
              duration={duration}
              paused={paused || exiting}
              color={tone.iconColor}
              resetKey={countdownKey ?? `${variant}|${title}|${duration}`}
            />
          ) : null}
        </View>

        <View className="min-h-9 min-w-0 flex-1 justify-center">
          <Text
            numberOfLines={2}
            className="text-sm font-medium leading-5 text-popover-foreground"
            style={{ color: colors.popoverForeground }}
          >
            {title}
          </Text>
          {description !== undefined ? (
            typeof description === 'string' || typeof description === 'number' ? (
              <Text
                numberOfLines={3}
                className="mt-1 text-sm leading-5 text-muted-foreground"
                style={{ color: colors.mutedForeground }}
              >
                {description}
              </Text>
            ) : (
              <View className="mt-1">{description}</View>
            )
          ) : null}
        </View>

        {action ? (
          <PressableFeedback
            feedback="scale-highlight"
            highlightColor={colors.primary}
            onPress={(event) => {
              event.stopPropagation()
              action.onPress()
            }}
            accessibilityRole="button"
            className="mt-0.5 shrink-0 rounded-full bg-primary-soft px-3 py-1.5"
            style={{ backgroundColor: colors.primarySoft }}
          >
            <Text
              className="text-xs font-medium text-primary-soft-foreground"
              style={{ color: colors.primarySoftForeground }}
            >
              {action.label}
            </Text>
          </PressableFeedback>
        ) : null}

        {dismissible && onDismiss ? (
          <PressableFeedback
            feedback="scale-highlight"
            highlightColor={colors.foreground}
            onPress={(event) => {
              event.stopPropagation()
              onDismiss()
            }}
            accessibilityRole="button"
            accessibilityLabel="关闭通知"
            className="h-8 w-8 shrink-0 items-center justify-center rounded-full"
          >
            <CloseIcon size={16} color={colors.mutedForeground} />
          </PressableFeedback>
        ) : null}
      </Animated.View>
    </View>
  )

  const cardSurfaceStyle: ViewStyle = {
    backgroundColor: colors.popover,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radiusTokens.lg,
    height: clampedCardHeight,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: isDark ? 0.36 : 0.1,
    shadowRadius: 12,
    elevation: 6,
  }

  return (
    <Animated.View
      accessible
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      className={cn('w-full', className)}
      style={[outerAnimatedStyle, style]}
    >
      <GestureDetector gesture={panGesture}>
        {canToggleExpand && onPressCard ? (
          <Pressable
            onPress={onPressCard}
            accessibilityRole="button"
            accessibilityLabel={expanded ? '收起通知堆叠' : '展开通知堆叠'}
            accessibilityState={{ expanded }}
            className="w-full rounded-lg border border-border bg-popover"
            style={cardSurfaceStyle}
          >
            {innerContent}
          </Pressable>
        ) : (
          <View className="w-full rounded-lg border border-border bg-popover" style={cardSurfaceStyle}>
            {innerContent}
          </View>
        )}
      </GestureDetector>
    </Animated.View>
  )
}

interface ToastCountdownRingProps {
  duration: number
  paused: boolean
  color: string
  resetKey: string | number
}

function ToastCountdownRing({ duration, paused, color, resetKey }: ToastCountdownRingProps) {
  const [fraction, setFraction] = useState(0)
  const elapsedRef = useRef(0)
  const lastKeyRef = useRef(resetKey)

  useEffect(() => {
    if (lastKeyRef.current !== resetKey) {
      lastKeyRef.current = resetKey
      elapsedRef.current = 0
      setFraction(0)
    }
    if (duration <= 0 || paused || typeof requestAnimationFrame === 'undefined') return

    let rafId = 0
    let lastTime: number | null = null

    const tick = (now: number) => {
      if (lastTime !== null) {
        const dt = Math.max(0, now - lastTime)
        elapsedRef.current = Math.min(duration, elapsedRef.current + dt)
        setFraction(elapsedRef.current / duration)
      }
      lastTime = now
      if (elapsedRef.current < duration) {
        rafId = requestAnimationFrame(tick)
      }
    }

    rafId = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(rafId)
    }
  }, [duration, paused, resetKey])

  return (
    <View
      pointerEvents="none"
      style={styles.countdownRing}
    >
      <Svg width={44} height={44} viewBox="0 0 44 44" fill="none">
        <Circle
          cx={22}
          cy={22}
          r={RING_RADIUS}
          fill="none"
          stroke={color}
          strokeWidth={1.75}
          opacity={0.15}
        />
        <Circle
          cx={22}
          cy={22}
          r={RING_RADIUS}
          fill="none"
          stroke={color}
          strokeWidth={1.75}
          strokeDasharray={`${RING_CIRCUMFERENCE} ${RING_CIRCUMFERENCE}`}
          strokeDashoffset={RING_CIRCUMFERENCE * fraction}
          strokeLinecap="round"
        />
      </Svg>
    </View>
  )
}

function getToastTone(
  variant: ToastVariant,
  loading: boolean,
  colors: ReturnType<typeof useUmiTheme>['colors'],
) {
  if (loading) {
    return { backgroundColor: colors.primarySoft, iconColor: colors.primary }
  }
  switch (variant) {
    case 'success':
      return { backgroundColor: colors.successSoft, iconColor: colors.success }
    case 'warning':
      return { backgroundColor: colors.warningSoft, iconColor: colors.warning }
    case 'error':
      return { backgroundColor: colors.destructiveSoft, iconColor: colors.destructive }
    default:
      return { backgroundColor: colors.primarySoft, iconColor: colors.primary }
  }
}

function renderToastIcon(variant: ToastVariant, loading: boolean, iconColor: string) {
  if (loading) {
    return <Spinner size="sm" color="primary" />
  }
  switch (variant) {
    case 'success':
      return <CheckIcon size={18} color={iconColor} strokeWidth={2.25} />
    case 'warning':
      return <AlertTriangleIcon size={18} color={iconColor} strokeWidth={2.25} />
    case 'error':
      return <AlertCircleIcon size={18} color={iconColor} strokeWidth={2.25} />
    default:
      return <InfoIcon size={18} color={iconColor} strokeWidth={2.25} />
  }
}

const styles = StyleSheet.create({
  viewport: {
    position: 'absolute',
    left: 0,
    right: 0,
    zIndex: 80,
  },
  stackedSlot: {
    position: 'absolute',
    left: 0,
    right: 0,
  },
  anchorBottom: {
    bottom: 0,
  },
  anchorTop: {
    top: 0,
  },
  cardClip: {
    width: '100%',
    overflow: 'hidden',
    borderRadius: radiusTokens.lg - 1,
  },
  countdownRing: {
    position: 'absolute',
    top: -4,
    left: -4,
    width: 44,
    height: 44,
    transform: [{ rotate: '-90deg' }],
  },
})
