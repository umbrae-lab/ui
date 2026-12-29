import { useRef, useState } from 'react'
import {
  type NativeSyntheticEvent,
  Pressable,
  type StyleProp,
  TextInput,
  type TextInputHandle,
  type TextInputProps,
  View,
  type ViewStyle,
} from 'react-native'
import { cn } from '../lib/cn'
import { useControllableState } from '../lib/use-controllable-state'
import { FocusRing } from '../primitives/focus-ring'
import { CloseIcon, SearchIcon } from '../primitives/icons'
import { useUmiTheme } from '../provider/umi-native-provider'

const searchSizeClasses = {
  sm: 'h-9 px-3 gap-2',
  default: 'h-11 px-3.5 gap-2.5',
  lg: 'h-12 px-4 gap-3',
} as const

const searchTextSizeClasses = {
  sm: 'text-xs',
  default: 'text-sm',
  lg: 'text-base',
} as const

const searchIconSizes = {
  sm: 15,
  default: 16,
  lg: 18,
} as const

export interface SearchFieldProps extends TextInputProps {
  /** 搜索框形态：圆角矩形或胶囊形。 */
  variant?: 'default' | 'pill'
  /** 尺寸规格。 */
  size?: 'sm' | 'default' | 'lg'
  /** 点击清除按钮时触发的回调。 */
  onClear?: () => void
  /** 禁用输入。 */
  disabled?: boolean
  /** 外层容器的 Tailwind 类名。 */
  containerClassName?: string
  /** 外层容器样式。 */
  containerStyle?: StyleProp<ViewStyle>
  /** 清除按钮的无障碍标签。 */
  clearButtonLabel?: string
}

export function SearchField({
  variant = 'default',
  size = 'default',
  onClear,
  disabled = false,
  containerClassName,
  containerStyle,
  clearButtonLabel = 'Clear search',
  value,
  defaultValue,
  onChangeText,
  placeholder = 'Search...',
  placeholderTextColor,
  selectionColor,
  returnKeyType = 'search',
  inputMode = 'search',
  editable,
  className,
  style,
  onFocus,
  onBlur,
  ...props
}: SearchFieldProps) {
  const { colors } = useUmiTheme()
  const inputRef = useRef<TextInputHandle>(null)
  const [focused, setFocused] = useState(false)
  const [currentValue, setCurrentValue] = useControllableState<string>({
    value,
    defaultValue: defaultValue ?? '',
    onChange: onChangeText,
  })

  const isEditable = editable ?? !disabled
  const hasValue = currentValue.length > 0

  const borderColor = focused ? colors.ring : variant === 'pill' ? 'transparent' : colors.input

  const handleFocus = (event: NativeSyntheticEvent<{ target: number }>) => {
    setFocused(true)
    onFocus?.(event)
  }

  const handleBlur = (event: NativeSyntheticEvent<{ target: number }>) => {
    setFocused(false)
    onBlur?.(event)
  }

  const handleClear = () => {
    if (disabled) return
    setCurrentValue('')
    onClear?.()
    inputRef.current?.focus()
  }

  const radiusClassName = variant === 'pill' ? 'rounded-full' : 'rounded-xl'

  return (
    <View
      className={cn(
        'relative flex-row items-center border',
        variant === 'pill' ? 'rounded-full bg-surface-secondary' : 'rounded-xl bg-surface',
        searchSizeClasses[size],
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
      <FocusRing active={focused} color={borderColor} radiusClassName={radiusClassName} />
      <View className="shrink-0 items-center justify-center">
        <SearchIcon
          size={searchIconSizes[size]}
          color={focused ? colors.primary : colors.mutedForeground}
        />
      </View>
      <TextInput
        ref={inputRef}
        accessibilityRole="search"
        accessibilityState={{ disabled }}
        editable={isEditable}
        value={currentValue}
        onChangeText={setCurrentValue}
        placeholder={placeholder}
        placeholderTextColor={placeholderTextColor ?? colors.mutedForeground}
        selectionColor={selectionColor ?? colors.primary}
        returnKeyType={returnKeyType}
        inputMode={inputMode}
        onFocus={handleFocus}
        onBlur={handleBlur}
        className={cn('flex-1 h-full text-foreground', searchTextSizeClasses[size], className)}
        style={[{ color: colors.foreground }, style]}
        {...props}
      />
      {hasValue && !disabled ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={clearButtonLabel}
          hitSlop={8}
          onPress={handleClear}
          className="h-5 w-5 shrink-0 items-center justify-center rounded-full bg-surface-tertiary"
          style={{ backgroundColor: colors.surfaceTertiary }}
        >
          <CloseIcon size={12} color={colors.mutedForeground} strokeWidth={2.2} />
        </Pressable>
      ) : null}
    </View>
  )
}
