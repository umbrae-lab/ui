import { createContext, type ReactNode, useContext, useEffect, useMemo, useState } from 'react'
import {
  BackHandler,
  type GestureResponderEvent,
  Pressable,
  type PressableProps,
  StyleSheet,
  Text,
  type TextProps,
  View,
  type ViewProps,
} from 'react-native'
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
import { useControllableState } from '../lib/use-controllable-state'
import { CloseIcon } from '../primitives/icons'
import { Portal } from '../primitives/portal'
import { PressableFeedback } from '../primitives/pressable-feedback'
import { useAnimationEnabled, useUmiTheme } from '../provider/umi-native-provider'
import { springConfigs } from '../theme/tokens'

interface DialogContextValue {
  open: boolean
  setOpen: (next: boolean) => void
  dismissible: boolean
}

const DialogContext = createContext<DialogContextValue | null>(null)

function useDialogContext(component: string): DialogContextValue {
  const ctx = useContext(DialogContext)
  if (!ctx) {
    throw new Error(`${component} must be used within a Dialog`)
  }
  return ctx
}

export interface DialogProps {
  /** 受控打开状态。 */
  open?: boolean
  /** 非受控初始状态。 */
  defaultOpen?: boolean
  /** 状态变化回调。 */
  onOpenChange?: (open: boolean) => void
  /** 是否允许点击遮罩或按硬件返回键关闭，默认 `true`。 */
  dismissible?: boolean
  children?: ReactNode
}

export function Dialog({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  dismissible = true,
  children,
}: DialogProps) {
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  })

  const value = useMemo<DialogContextValue>(
    () => ({ open, setOpen, dismissible }),
    [open, setOpen, dismissible],
  )

  return <DialogContext.Provider value={value}>{children}</DialogContext.Provider>
}

export interface DialogTriggerProps extends Omit<PressableProps, 'children'> {
  children?: ReactNode
}

export function DialogTrigger({ children, disabled, onPress, ...props }: DialogTriggerProps) {
  const { open, setOpen } = useDialogContext('DialogTrigger')

  const handlePress = (event: GestureResponderEvent) => {
    onPress?.(event)
    if (!disabled) {
      setOpen(true)
    }
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ expanded: open, disabled: Boolean(disabled) }}
      disabled={disabled}
      onPress={handlePress}
      {...props}
    >
      {children}
    </Pressable>
  )
}

export interface DialogCloseProps extends Omit<PressableProps, 'children'> {
  children?: ReactNode
}

export function DialogClose({ children, disabled, onPress, ...props }: DialogCloseProps) {
  const { setOpen } = useDialogContext('DialogClose')

  const handlePress = (event: GestureResponderEvent) => {
    onPress?.(event)
    if (!disabled) {
      setOpen(false)
    }
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: Boolean(disabled) }}
      disabled={disabled}
      onPress={handlePress}
      {...props}
    >
      {children}
    </Pressable>
  )
}

export interface DialogContentProps extends ViewProps {
  /** 覆盖根部 `dismissible` 配置。 */
  dismissible?: boolean
  /** 是否显示右上角关闭按钮，默认 `true`。 */
  showCloseButton?: boolean
  /** 右上角关闭按钮的无障碍标签。 */
  closeAccessibilityLabel?: string
  /** 遮罩层的额外 className。 */
  overlayClassName?: string
  /** 单独关闭弹窗进出场动画。 */
  disableAnimation?: boolean
  children?: ReactNode
}

const EXIT_DURATION = 160

export function DialogContent({
  dismissible: dismissibleProp,
  showCloseButton = true,
  closeAccessibilityLabel = '关闭对话框',
  overlayClassName,
  disableAnimation = false,
  className,
  style,
  children,
  ...props
}: DialogContentProps) {
  const dialogContext = useDialogContext('DialogContent')
  const { open, setOpen, dismissible: rootDismissible } = dialogContext
  const { colors, isDark } = useUmiTheme()
  const animationsEnabled = useAnimationEnabled(disableAnimation)
  const insets = useSafeAreaInsets()
  const isDismissible = dismissibleProp ?? rootDismissible

  const [mounted, setMounted] = useState(open)
  const progress = useSharedValue(open ? 1 : 0)

  useEffect(() => {
    if (open) {
      setMounted(true)
      progress.value = animationsEnabled ? withSpring(1, springConfigs.snappy) : 1
      return
    }
    if (!mounted) return
    if (!animationsEnabled) {
      progress.value = 0
      setMounted(false)
      return
    }
    progress.value = withTiming(0, {
      duration: EXIT_DURATION,
      easing: Easing.out(Easing.cubic),
    })
    const timer = setTimeout(() => {
      setMounted(false)
    }, EXIT_DURATION + 15)
    return () => {
      clearTimeout(timer)
    }
  }, [open, mounted, animationsEnabled, progress])

  useEffect(() => {
    if (!open || typeof BackHandler?.addEventListener !== 'function') return
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (isDismissible) {
        setOpen(false)
      }
      return true
    })
    return () => {
      subscription.remove()
    }
  }, [open, isDismissible, setOpen])

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 1], [0, 1]),
  }))

  const cardAnimatedStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 1], [0, 1]),
    transform: [
      { scale: interpolate(progress.value, [0, 1], [0.94, 1]) },
      { translateY: interpolate(progress.value, [0, 1], [8, 0]) },
    ],
  }))

  if (!mounted) return null

  return (
    <Portal>
      <DialogContext.Provider value={dialogContext}>
        <View
          pointerEvents={open ? 'auto' : 'none'}
          style={[
            StyleSheet.absoluteFillObject,
            styles.overlay,
            {
              paddingTop: Math.max(insets.top + 16, 24),
              paddingBottom: Math.max(insets.bottom + 16, 24),
              paddingLeft: Math.max(insets.left + 16, 20),
              paddingRight: Math.max(insets.right + 16, 20),
            },
          ]}
          className={cn('items-center justify-center', overlayClassName)}
        >
          <Animated.View
            style={[
              StyleSheet.absoluteFillObject,
              { backgroundColor: colors.backdrop },
              backdropStyle,
            ]}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={closeAccessibilityLabel}
              style={StyleSheet.absoluteFillObject}
              onPress={() => {
                if (isDismissible) {
                  setOpen(false)
                }
              }}
            />
          </Animated.View>

          <Animated.View
            accessible
            accessibilityRole="summary"
            className={cn(
              'relative z-10 w-full max-w-md rounded-2xl border border-border bg-card p-6',
              className,
            )}
            style={[
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                shadowColor: '#000000',
                shadowOffset: { width: 0, height: 12 },
                shadowOpacity: isDark ? 0.45 : 0.16,
                shadowRadius: 24,
                elevation: 12,
              },
              cardAnimatedStyle,
              style,
            ]}
            {...props}
          >
            {showCloseButton ? (
              <View style={styles.closeButtonWrapper}>
                <PressableFeedback
                  feedback="scale-highlight"
                  highlightColor={colors.foreground}
                  accessibilityRole="button"
                  accessibilityLabel={closeAccessibilityLabel}
                  onPress={() => setOpen(false)}
                  className="h-8 w-8 items-center justify-center rounded-full"
                >
                  <CloseIcon size={16} color={colors.mutedForeground} />
                </PressableFeedback>
              </View>
            ) : null}
            {children}
          </Animated.View>
        </View>
      </DialogContext.Provider>
    </Portal>
  )
}

export function DialogHeader({ className, ...props }: ViewProps) {
  return <View className={cn('gap-1.5 pb-4 pr-7', className)} {...props} />
}

export function DialogTitle({ className, style, ...props }: TextProps) {
  const { colors } = useUmiTheme()
  return (
    <Text
      accessibilityRole="header"
      className={cn('text-lg font-semibold leading-6 text-card-foreground', className)}
      style={[{ color: colors.cardForeground }, style]}
      {...props}
    />
  )
}

export function DialogDescription({ className, style, ...props }: TextProps) {
  const { colors } = useUmiTheme()
  return (
    <Text
      className={cn('text-sm leading-5 text-muted-foreground', className)}
      style={[{ color: colors.mutedForeground }, style]}
      {...props}
    />
  )
}

export function DialogFooter({ className, ...props }: ViewProps) {
  return (
    <View className={cn('mt-5 flex-row items-center justify-end gap-2.5', className)} {...props} />
  )
}

const styles = StyleSheet.create({
  overlay: {
    zIndex: 50,
  },
  closeButtonWrapper: {
    position: 'absolute',
    top: 14,
    right: 14,
    zIndex: 10,
  },
})
