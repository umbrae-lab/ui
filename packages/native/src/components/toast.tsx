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
import { type StyleProp, StyleSheet, Text, View, type ViewStyle } from 'react-native'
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
import { cn } from '../lib/cn'
import {
  AlertCircleIcon,
  AlertTriangleIcon,
  CheckCircleIcon,
  CloseIcon,
  InfoIcon,
} from '../primitives/icons'
import { Portal } from '../primitives/portal'
import { PressableFeedback } from '../primitives/pressable-feedback'
import { useAnimationEnabled, useUmiTheme } from '../provider/umi-native-provider'
import { springConfigs } from '../theme/tokens'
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
  /** 同时可见的最大通知数量，默认 `3`。 */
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
  action?: ToastAction
  dismissible?: boolean
  onDismiss?: () => void
  placement?: ToastPlacement
  disableAnimation?: boolean
  /** 内部驱动退场动画的标志位。 */
  exiting?: boolean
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

export function ToastProvider({
  children,
  placement = 'bottom',
  maxVisible = 3,
  duration = 3500,
  offset = 12,
  disableAnimation = false,
}: ToastProviderProps) {
  const insets = useSafeAreaInsets()
  const animationsEnabled = useAnimationEnabled(disableAnimation)
  const [items, setItems] = useState<ToastRecord[]>([])
  const sequenceRef = useRef(0)
  const removalTimersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map())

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
      const limit = Math.max(1, maxVisible)
      setItems((prev) => {
        const filtered = prev.filter((item) => item.id !== record.id)
        return [...filtered, record].slice(-limit)
      })
      return record.id
    }

    const promise = <T,>(task: Promise<T>, messages: ToastPromiseMessages<T>): Promise<T> => {
      const loadingRecord = createRecord(messages.loading, { variant: 'info', loading: true })
      const limit = Math.max(1, maxVisible)
      setItems((prev) =>
        [...prev.filter((item) => item.id !== loadingRecord.id), loadingRecord].slice(-limit),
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
  }, [maxVisible, dismiss])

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
              className={cn(
                'w-full max-w-md self-center gap-2.5',
                placement === 'top' ? 'flex-col-reverse' : 'flex-col',
              )}
            >
              {items.map((item) => (
                <ToastEntry
                  key={item.id}
                  item={item}
                  defaultDuration={duration}
                  placement={placement}
                  disableAnimation={disableAnimation}
                  onRequestDismiss={() => dismiss(item.id)}
                />
              ))}
            </View>
          </View>
        </Portal>
      ) : null}
    </ToastContext.Provider>
  )
}

interface ToastEntryProps {
  item: ToastRecord
  defaultDuration: number
  placement: ToastPlacement
  disableAnimation: boolean
  onRequestDismiss: () => void
}

function ToastEntry({
  item,
  defaultDuration,
  placement,
  disableAnimation,
  onRequestDismiss,
}: ToastEntryProps) {
  const effectiveDuration = item.loading ? 0 : (item.duration ?? defaultDuration)

  useEffect(() => {
    if (item.exiting || effectiveDuration <= 0) return
    const timer = setTimeout(() => {
      onRequestDismiss()
    }, effectiveDuration)
    return () => {
      clearTimeout(timer)
    }
  }, [item.exiting, item.variant, item.title, item.loading, effectiveDuration, onRequestDismiss])

  return (
    <Toast
      title={item.title}
      description={item.description}
      variant={item.variant}
      loading={item.loading}
      action={item.action}
      dismissible={item.dismissible}
      placement={placement}
      disableAnimation={disableAnimation}
      exiting={item.exiting}
      onDismiss={onRequestDismiss}
    />
  )
}

export function Toast({
  title,
  description,
  variant = 'info',
  loading = false,
  action,
  dismissible = true,
  onDismiss,
  placement = 'bottom',
  disableAnimation = false,
  exiting = false,
  className,
  style,
}: ToastProps) {
  const { colors, isDark } = useUmiTheme()
  const animationsEnabled = useAnimationEnabled(disableAnimation)
  const enterOffset = placement === 'top' ? -18 : 18

  const progress = useSharedValue(animationsEnabled ? 0 : 1)
  const dragX = useSharedValue(0)
  const dragY = useSharedValue(0)

  useEffect(() => {
    if (exiting) {
      if (animationsEnabled) {
        progress.value = withTiming(0, {
          duration: EXIT_DURATION,
          easing: Easing.out(Easing.cubic),
        })
      } else {
        progress.value = 0
      }
      return
    }
    progress.value = animationsEnabled ? withSpring(1, springConfigs.snappy) : 1
  }, [exiting, animationsEnabled, progress])

  const panGesture = useMemo(
    () =>
      Gesture.Pan()
        .enabled(dismissible && !exiting)
        .minDistance(6)
        .runOnJS(true)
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
        }),
    [dismissible, exiting, placement, animationsEnabled, onDismiss, dragX, dragY],
  )

  const animatedStyle = useAnimatedStyle(() => {
    const dragFade = Math.max(0.25, 1 - Math.abs(dragX.value) / 220)
    return {
      opacity: interpolate(progress.value, [0, 1], [0, 1]) * dragFade,
      transform: [
        { translateX: dragX.value },
        { translateY: interpolate(progress.value, [0, 1], [enterOffset, 0]) + dragY.value },
        { scale: interpolate(progress.value, [0, 1], [0.95, 1]) },
      ],
    }
  }, [enterOffset])

  const badgeStyle = getToastBadgeStyle(variant, loading, colors)

  return (
    <GestureDetector gesture={panGesture}>
      <Animated.View
        accessible
        accessibilityRole="alert"
        accessibilityLiveRegion="polite"
        className={cn(
          'w-full flex-row items-center gap-3 rounded-2xl border border-border bg-popover px-3.5 py-3',
          className,
        )}
        style={[
          {
            backgroundColor: colors.popover,
            borderColor: colors.border,
            shadowColor: '#000000',
            shadowOffset: { width: 0, height: 8 },
            shadowOpacity: isDark ? 0.44 : 0.14,
            shadowRadius: 18,
            elevation: 10,
          },
          animatedStyle,
          style,
        ]}
      >
        <View
          className="h-9 w-9 shrink-0 items-center justify-center rounded-full"
          style={{ backgroundColor: badgeStyle.backgroundColor }}
        >
          {renderToastIcon(variant, loading, colors)}
        </View>

        <View className="min-w-0 flex-1">
          <Text
            numberOfLines={2}
            className="text-sm font-semibold leading-5 text-popover-foreground"
            style={{ color: colors.popoverForeground }}
          >
            {title}
          </Text>
          {description !== undefined ? (
            typeof description === 'string' || typeof description === 'number' ? (
              <Text
                numberOfLines={3}
                className="mt-0.5 text-xs leading-4 text-muted-foreground"
                style={{ color: colors.mutedForeground }}
              >
                {description}
              </Text>
            ) : (
              <View className="mt-0.5">{description}</View>
            )
          ) : null}
        </View>

        {action ? (
          <PressableFeedback
            feedback="scale-highlight"
            highlightColor={colors.primary}
            onPress={action.onPress}
            accessibilityRole="button"
            className="shrink-0 rounded-full bg-primary-soft px-3 py-1.5"
            style={{ backgroundColor: colors.primarySoft }}
          >
            <Text
              className="text-xs font-semibold text-primary-soft-foreground"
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
            onPress={onDismiss}
            accessibilityRole="button"
            accessibilityLabel="关闭通知"
            className="h-7 w-7 shrink-0 items-center justify-center rounded-full"
          >
            <CloseIcon size={14} color={colors.mutedForeground} />
          </PressableFeedback>
        ) : null}
      </Animated.View>
    </GestureDetector>
  )
}

function getToastBadgeStyle(
  variant: ToastVariant,
  loading: boolean,
  colors: ReturnType<typeof useUmiTheme>['colors'],
) {
  if (loading) {
    return { backgroundColor: colors.primarySoft }
  }
  switch (variant) {
    case 'success':
      return { backgroundColor: colors.successSoft }
    case 'warning':
      return { backgroundColor: colors.warningSoft }
    case 'error':
      return { backgroundColor: colors.destructiveSoft }
    default:
      return { backgroundColor: colors.primarySoft }
  }
}

function renderToastIcon(
  variant: ToastVariant,
  loading: boolean,
  colors: ReturnType<typeof useUmiTheme>['colors'],
) {
  if (loading) {
    return <Spinner size="sm" color="primary" />
  }
  switch (variant) {
    case 'success':
      return <CheckCircleIcon size={18} color={colors.success} />
    case 'warning':
      return <AlertTriangleIcon size={18} color={colors.warning} />
    case 'error':
      return <AlertCircleIcon size={18} color={colors.destructive} />
    default:
      return <InfoIcon size={18} color={colors.primary} />
  }
}

const styles = StyleSheet.create({
  viewport: {
    position: 'absolute',
    left: 0,
    right: 0,
    zIndex: 80,
  },
})
