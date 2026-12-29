import { useState } from 'react'
import {
  type NativeSyntheticEvent,
  type StyleProp,
  Text,
  TextInput,
  type TextInputProps,
  View,
  type ViewStyle,
} from 'react-native'
import { cn } from '../lib/cn'
import { useControllableState } from '../lib/use-controllable-state'
import { FocusRing } from '../primitives/focus-ring'
import { useUmiTheme } from '../provider/umi-native-provider'

export interface TextAreaProps extends TextInputProps {
  /** 可见文本行数，用于计算容器最小高度，默认 4。 */
  rows?: number
  /** 外观变体：默认描边表面或次级填充表面。 */
  variant?: 'default' | 'secondary'
  /** 错误校验态。 */
  invalid?: boolean
  /** 禁用输入。 */
  disabled?: boolean
  /** 是否在右下角显示字符计数（搭配 maxLength 显示 length / maxLength）。 */
  showCount?: boolean
  /** 外层容器的 Tailwind 类名。 */
  containerClassName?: string
  /** 外层容器样式。 */
  containerStyle?: StyleProp<ViewStyle>
}

export function TextArea({
  rows = 4,
  variant = 'default',
  invalid = false,
  disabled = false,
  showCount = false,
  containerClassName,
  containerStyle,
  className,
  style,
  value,
  defaultValue,
  onChangeText,
  maxLength,
  editable,
  placeholderTextColor,
  selectionColor,
  onFocus,
  onBlur,
  ...props
}: TextAreaProps) {
  const { colors } = useUmiTheme()
  const [focused, setFocused] = useState(false)
  const [currentValue, setCurrentValue] = useControllableState<string>({
    value,
    defaultValue: defaultValue ?? '',
    onChange: onChangeText,
  })

  const isEditable = editable ?? !disabled
  const minHeight = Math.max(1, rows) * 22 + 20

  const borderColor = invalid
    ? colors.destructive
    : focused
      ? colors.ring
      : variant === 'secondary'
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

  const isOverLimit = maxLength !== undefined && currentValue.length > maxLength

  return (
    <View
      className={cn('w-full', disabled && 'opacity-50', containerClassName)}
      style={containerStyle}
    >
      <View
        className={cn(
          'relative rounded-xl border px-3.5 py-2.5',
          variant === 'secondary' ? 'bg-surface-secondary' : 'bg-surface',
        )}
        style={{
          borderColor,
          borderWidth: 1,
          minHeight,
        }}
      >
        <FocusRing active={focused || invalid} color={borderColor} radiusClassName="rounded-xl" />
        <TextInput
          multiline
          numberOfLines={rows}
          maxLength={maxLength}
          textAlignVertical="top"
          editable={isEditable}
          value={currentValue}
          onChangeText={setCurrentValue}
          placeholderTextColor={placeholderTextColor ?? colors.mutedForeground}
          selectionColor={selectionColor ?? colors.primary}
          accessibilityState={{ disabled }}
          onFocus={handleFocus}
          onBlur={handleBlur}
          className={cn('flex-1 text-sm leading-5 text-foreground', className)}
          style={[{ color: colors.foreground, minHeight: Math.max(1, rows) * 22 }, style]}
          {...props}
        />
      </View>
      {showCount ? (
        <Text
          className={cn(
            'mt-1.5 text-right text-xs text-muted-foreground',
            (invalid || isOverLimit) && 'text-destructive',
          )}
          style={{ color: invalid || isOverLimit ? colors.destructive : colors.mutedForeground }}
        >
          {maxLength !== undefined
            ? `${currentValue.length} / ${maxLength}`
            : String(currentValue.length)}
        </Text>
      ) : null}
    </View>
  )
}
