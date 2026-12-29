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
  Pressable,
  type StyleProp,
  StyleSheet,
  Text,
  TextInput,
  type TextInputHandle,
  View,
  type ViewProps,
  type ViewStyle,
} from 'react-native'
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated'
import { cn } from '../lib/cn'
import { useControllableState } from '../lib/use-controllable-state'
import { FocusRing } from '../primitives/focus-ring'
import { useAnimationEnabled, useUmiTheme } from '../provider/umi-native-provider'

interface InputOTPContextValue {
  value: string
  maxLength: number
  isFocused: boolean
  activeIndex: number
  variant: 'default' | 'secondary'
  invalid: boolean
  disabled: boolean
  focusInput: () => void
}

const InputOTPContext = createContext<InputOTPContextValue | null>(null)

function useInputOTPContext(): InputOTPContextValue {
  const ctx = useContext(InputOTPContext)
  if (!ctx) {
    throw new Error('InputOTPSlot must be rendered inside InputOTP')
  }
  return ctx
}

export interface InputOTPProps {
  /** 受控值。 */
  value?: string
  /** 非受控初始值。 */
  defaultValue?: string
  /** 输入内容变更回调。 */
  onChange?: (value: string) => void
  /** 当长度达到 maxLength 时触发。 */
  onComplete?: (value: string) => void
  /** 验证码长度，默认 6。 */
  maxLength?: number
  /** 槽位外观变体。 */
  variant?: 'default' | 'secondary'
  /** 错误态。 */
  invalid?: boolean
  /** 禁用输入。 */
  disabled?: boolean
  /** 仅允许输入数字字符，默认 true。 */
  numericOnly?: boolean
  /** 自动聚焦隐藏输入框。 */
  autoFocus?: boolean
  /** 自定义槽位与分组组合；省略时自动生成 maxLength 个槽位。 */
  children?: ReactNode
  className?: string
  style?: StyleProp<ViewStyle>
  testID?: string
}

export function InputOTP({
  value,
  defaultValue = '',
  onChange,
  onComplete,
  maxLength = 6,
  variant = 'default',
  invalid = false,
  disabled = false,
  numericOnly = true,
  autoFocus = false,
  children,
  className,
  style,
  testID,
}: InputOTPProps) {
  const inputRef = useRef<TextInputHandle>(null)
  const [isFocused, setIsFocused] = useState(false)
  const onCompleteRef = useRef(onComplete)
  onCompleteRef.current = onComplete

  const [currentValue, setCurrentValue] = useControllableState<string>({
    value,
    defaultValue,
    onChange,
  })

  const focusInput = useCallback(() => {
    if (disabled) return
    inputRef.current?.focus()
  }, [disabled])

  const handleChangeText = useCallback(
    (raw: string) => {
      if (disabled) return
      const sanitized = (numericOnly ? raw.replace(/[^0-9]/g, '') : raw).slice(0, maxLength)
      setCurrentValue(sanitized)
      if (sanitized.length === maxLength && sanitized !== currentValue) {
        onCompleteRef.current?.(sanitized)
      }
    },
    [disabled, numericOnly, maxLength, setCurrentValue, currentValue],
  )

  const activeIndex = Math.min(currentValue.length, Math.max(0, maxLength - 1))

  const contextValue = useMemo<InputOTPContextValue>(
    () => ({
      value: currentValue,
      maxLength,
      isFocused,
      activeIndex,
      variant,
      invalid,
      disabled,
      focusInput,
    }),
    [currentValue, maxLength, isFocused, activeIndex, variant, invalid, disabled, focusInput],
  )

  const defaultSlots = useMemo(() => {
    if (children !== undefined) return null
    const indices: number[] = []
    for (let i = 0; i < maxLength; i += 1) {
      indices.push(i)
    }
    return (
      <InputOTPGroup>
        {indices.map((idx) => (
          <InputOTPSlot key={idx} index={idx} />
        ))}
      </InputOTPGroup>
    )
  }, [children, maxLength])

  return (
    <InputOTPContext.Provider value={contextValue}>
      <View
        testID={testID}
        className={cn('relative flex-row items-center gap-2', disabled && 'opacity-50', className)}
        style={style}
      >
        <View pointerEvents="none" style={styles.hiddenInputWrap}>
          <TextInput
            ref={inputRef}
            value={currentValue}
            onChangeText={handleChangeText}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            maxLength={maxLength}
            editable={!disabled}
            autoFocus={autoFocus}
            caretHidden
            autoComplete="one-time-code"
            keyboardType={numericOnly ? 'number-pad' : 'default'}
            inputMode={numericOnly ? 'numeric' : 'text'}
            accessibilityLabel="One-time verification code"
            style={styles.hiddenInput}
          />
        </View>
        {children ?? defaultSlots}
      </View>
    </InputOTPContext.Provider>
  )
}

export function InputOTPGroup({ className, ...props }: ViewProps) {
  return <View className={cn('flex-row items-center gap-2', className)} {...props} />
}

function BlinkingCaret({ color }: { color: string }) {
  const animationsEnabled = useAnimationEnabled()
  const opacity = useSharedValue(1)

  useEffect(() => {
    if (!animationsEnabled) {
      opacity.value = 1
      return
    }
    opacity.value = withRepeat(
      withSequence(withTiming(0, { duration: 480 }), withTiming(1, { duration: 480 })),
      -1,
      false,
    )
    return () => {
      cancelAnimation(opacity)
    }
  }, [animationsEnabled, opacity])

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }))

  return (
    <Animated.View
      style={[styles.caret, { backgroundColor: color }, animatedStyle]}
      pointerEvents="none"
    />
  )
}

export interface InputOTPSlotProps extends Omit<ViewProps, 'children'> {
  /** 当前槽位索引（从 0 开始）。 */
  index: number
  /** 是否以圆点遮掩已输入字符。 */
  mask?: boolean
}

export function InputOTPSlot({
  index,
  mask = false,
  className,
  style,
  ...props
}: InputOTPSlotProps) {
  const { colors } = useUmiTheme()
  const { value, isFocused, activeIndex, variant, invalid, disabled, focusInput } =
    useInputOTPContext()

  const char = value[index] ?? ''
  const hasChar = char.length > 0
  const isActive = isFocused && !disabled && index === activeIndex

  const borderColor = invalid
    ? colors.destructive
    : isActive
      ? colors.ring
      : variant === 'secondary'
        ? 'transparent'
        : colors.input

  return (
    <Pressable
      onPress={focusInput}
      disabled={disabled}
      accessibilityRole="text"
      accessibilityLabel={`Digit ${index + 1}`}
      className={cn(
        'relative h-12 w-11 items-center justify-center rounded-xl border',
        variant === 'secondary' ? 'bg-surface-secondary' : 'bg-surface',
        isActive && 'border-ring',
        className,
      )}
      style={[
        {
          borderColor,
          borderWidth: 1,
        },
        style,
      ]}
      {...props}
    >
      <FocusRing active={isActive || invalid} color={borderColor} radiusClassName="rounded-xl" />
      {hasChar ? (
        <Text
          className="text-lg font-semibold text-foreground"
          style={{ color: colors.foreground }}
        >
          {mask ? '•' : char}
        </Text>
      ) : isActive ? (
        <BlinkingCaret color={colors.primary} />
      ) : null}
    </Pressable>
  )
}

export function InputOTPSeparator({ className, children, style, ...props }: ViewProps) {
  const { colors } = useUmiTheme()

  return (
    <View className={cn('items-center justify-center px-0.5', className)} style={style} {...props}>
      {children ?? (
        <View
          className="h-0.5 w-2.5 rounded-full bg-border"
          style={{ backgroundColor: colors.border }}
        />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  hiddenInputWrap: {
    position: 'absolute',
    width: 1,
    height: 1,
    opacity: 0,
    overflow: 'hidden',
  },
  hiddenInput: {
    width: 1,
    height: 1,
    opacity: 0,
  },
  caret: {
    width: 2,
    height: 20,
    borderRadius: 1,
  },
})
