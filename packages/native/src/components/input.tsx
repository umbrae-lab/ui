import { cva, type VariantProps } from 'class-variance-authority'
import { type ReactNode, useState } from 'react'
import {
  type NativeSyntheticEvent,
  type StyleProp,
  TextInput,
  type TextInputProps,
  View,
  type ViewStyle,
} from 'react-native'
import { cn } from '../lib/cn'
import { FocusRing } from '../primitives/focus-ring'
import { useUmiTheme } from '../provider/umi-native-provider'

export const inputVariants = cva('flex-row items-center border', {
  variants: {
    variant: {
      default: 'bg-surface border-input',
      secondary: 'bg-surface-secondary border-transparent',
    },
    size: {
      sm: 'h-9 rounded-lg px-3 gap-2',
      default: 'h-11 rounded-xl px-3.5 gap-2.5',
      lg: 'h-12 rounded-xl px-4 gap-3',
    },
  },
  defaultVariants: {
    variant: 'default',
    size: 'default',
  },
})

const inputTextSizeClasses = {
  sm: 'text-xs',
  default: 'text-sm',
  lg: 'text-base',
} as const

export interface InputProps extends TextInputProps, VariantProps<typeof inputVariants> {
  /** 错误校验态，高亮错误边框。 */
  invalid?: boolean
  /** 禁用输入并降低不透明度。 */
  disabled?: boolean
  /** 输入框左侧附加内容（图标、前缀文本等）。 */
  startContent?: ReactNode
  /** 输入框右侧附加内容（清除按钮、单位、切换按钮等）。 */
  endContent?: ReactNode
  /** 外层聚焦响应容器的 Tailwind 类名。 */
  containerClassName?: string
  /** 外层容器的内联样式。 */
  containerStyle?: StyleProp<ViewStyle>
}

export function Input({
  variant = 'default',
  size = 'default',
  invalid = false,
  disabled = false,
  startContent,
  endContent,
  containerClassName,
  containerStyle,
  className,
  style,
  editable,
  placeholderTextColor,
  selectionColor,
  onFocus,
  onBlur,
  ...props
}: InputProps) {
  const { colors } = useUmiTheme()
  const [focused, setFocused] = useState(false)

  const resolvedSize = size ?? 'default'
  const resolvedVariant = variant ?? 'default'
  const isEditable = editable ?? !disabled

  const borderColor = invalid
    ? colors.destructive
    : focused
      ? colors.ring
      : resolvedVariant === 'secondary'
        ? 'transparent'
        : colors.input

  const handleFocus = (event: NativeSyntheticEvent<{ target: number }>) => {
    setFocused(true)
    onFocus?.(event)
  }

  const handleBlur = (event: NativeSyntheticEvent<{ target: number }>) => {
    setFocused(false)
    onBlur?.(event)
  }

  const highlightActive = focused || invalid
  const radiusClassName = resolvedSize === 'sm' ? 'rounded-lg' : 'rounded-xl'

  return (
    <View
      className={cn(
        'relative',
        inputVariants({ variant: resolvedVariant, size: resolvedSize }),
        disabled && 'opacity-50',
        containerClassName,
      )}
      style={[
        {
          borderColor,
          borderWidth: 1,
        },
        containerStyle,
      ]}
    >
      <FocusRing active={highlightActive} color={borderColor} radiusClassName={radiusClassName} />
      {startContent ? (
        <View className="shrink-0 items-center justify-center">{startContent}</View>
      ) : null}
      <TextInput
        editable={isEditable}
        placeholderTextColor={placeholderTextColor ?? colors.mutedForeground}
        selectionColor={selectionColor ?? colors.primary}
        accessibilityState={{ disabled }}
        onFocus={handleFocus}
        onBlur={handleBlur}
        className={cn(
          'flex-1 h-full text-foreground',
          inputTextSizeClasses[resolvedSize],
          className,
        )}
        style={[{ color: colors.foreground }, style]}
        {...props}
      />
      {endContent ? (
        <View className="shrink-0 items-center justify-center">{endContent}</View>
      ) : null}
    </View>
  )
}
