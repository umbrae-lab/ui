import { createContext, type ReactNode, useContext, useMemo } from 'react'
import { Text, type TextProps, View, type ViewProps } from 'react-native'
import { cn } from '../lib/cn'
import { FocusRing } from '../primitives/focus-ring'
import { useUmiTheme } from '../provider/umi-native-provider'
import { Label } from './label'

export interface TextFieldContextValue {
  isInvalid: boolean
  isDisabled: boolean
  isRequired: boolean
}

const defaultTextFieldContext: TextFieldContextValue = {
  isInvalid: false,
  isDisabled: false,
  isRequired: false,
}

const TextFieldContext = createContext<TextFieldContextValue>(defaultTextFieldContext)

export function useTextField(): TextFieldContextValue {
  return useContext(TextFieldContext)
}

export interface TextFieldProps extends ViewProps {
  /** 是否处于校验错误态，自动向下传递给 FieldError 与 InputGroup。 */
  isInvalid?: boolean
  /** 是否处于禁用态，自动向下传递给 Description 与 InputGroup。 */
  isDisabled?: boolean
  /** 是否为必填字段。 */
  isRequired?: boolean
  /** 便捷标签插槽，亦可直接使用子组件 <Label>。 */
  label?: ReactNode
  /** 便捷辅助说明，亦可直接使用子组件 <Description>。 */
  description?: ReactNode
  /** 便捷错误提示，提供时自动激活错误态并渲染 <FieldError>。 */
  error?: ReactNode
}

export function TextField({
  isInvalid,
  isDisabled = false,
  isRequired = false,
  label,
  description,
  error,
  children,
  className,
  ...props
}: TextFieldProps) {
  const resolvedInvalid = isInvalid ?? Boolean(error)

  const contextValue = useMemo<TextFieldContextValue>(
    () => ({
      isInvalid: resolvedInvalid,
      isDisabled,
      isRequired,
    }),
    [resolvedInvalid, isDisabled, isRequired],
  )

  return (
    <TextFieldContext.Provider value={contextValue}>
      <View className={cn('w-full gap-1.5', className)} {...props}>
        {label !== undefined && label !== null ? (
          <Label required={isRequired} disabled={isDisabled} invalid={resolvedInvalid}>
            {label}
          </Label>
        ) : null}
        {children}
        {description !== undefined && description !== null ? (
          <Description>{description}</Description>
        ) : null}
        {error !== undefined && error !== null ? <FieldError>{error}</FieldError> : null}
      </View>
    </TextFieldContext.Provider>
  )
}

export const Field = TextField

export interface DescriptionProps extends TextProps {
  /** 覆盖父级 TextField 传递的禁用态。 */
  isDisabled?: boolean
}

export function Description({
  isDisabled: isDisabledProp,
  className,
  style,
  ...props
}: DescriptionProps) {
  const { isDisabled: contextDisabled } = useTextField()
  const { colors } = useUmiTheme()
  const disabled = isDisabledProp ?? contextDisabled

  return (
    <Text
      className={cn('text-xs leading-4 text-muted-foreground', disabled && 'opacity-50', className)}
      style={[{ color: colors.mutedForeground }, style]}
      {...props}
    />
  )
}

export interface FieldErrorProps extends TextProps {
  /** 即使父级未标记为 isInvalid 也强制渲染。 */
  forceMount?: boolean
}

export function FieldError({
  forceMount = false,
  children,
  className,
  style,
  ...props
}: FieldErrorProps) {
  const { isInvalid } = useTextField()
  const { colors } = useUmiTheme()

  if (
    (!isInvalid && !forceMount) ||
    children === undefined ||
    children === null ||
    children === false
  ) {
    return null
  }

  return (
    <Text
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      className={cn('text-xs leading-4 font-medium text-destructive', className)}
      style={[{ color: colors.destructive }, style]}
      {...props}
    >
      {children}
    </Text>
  )
}

const inputGroupSizeClasses = {
  sm: 'min-h-9 rounded-lg px-2.5 gap-2',
  default: 'min-h-11 rounded-xl px-3 gap-2.5',
  lg: 'min-h-12 rounded-xl px-3.5 gap-3',
} as const

export interface InputGroupProps extends ViewProps {
  variant?: 'default' | 'secondary'
  size?: 'sm' | 'default' | 'lg'
  isInvalid?: boolean
  isDisabled?: boolean
  focused?: boolean
  prefix?: ReactNode
  suffix?: ReactNode
}

export function InputGroup({
  variant = 'default',
  size = 'default',
  isInvalid: isInvalidProp,
  isDisabled: isDisabledProp,
  focused = false,
  prefix,
  suffix,
  children,
  className,
  style,
  ...props
}: InputGroupProps) {
  const { isInvalid: contextInvalid, isDisabled: contextDisabled } = useTextField()
  const { colors } = useUmiTheme()

  const invalid = isInvalidProp ?? contextInvalid
  const disabled = isDisabledProp ?? contextDisabled

  const borderColor = invalid
    ? colors.destructive
    : focused
      ? colors.ring
      : variant === 'secondary'
        ? 'transparent'
        : colors.input

  const radiusClassName = size === 'sm' ? 'rounded-lg' : 'rounded-xl'

  return (
    <View
      className={cn(
        'relative flex-row items-center border',
        variant === 'secondary' ? 'bg-surface-secondary' : 'bg-surface',
        inputGroupSizeClasses[size],
        disabled && 'opacity-50',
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
      <FocusRing active={focused || invalid} color={borderColor} radiusClassName={radiusClassName} />
      {prefix ? <View className="shrink-0 items-center justify-center">{prefix}</View> : null}
      <View className="flex-1 flex-row items-center">{children}</View>
      {suffix ? <View className="shrink-0 items-center justify-center">{suffix}</View> : null}
    </View>
  )
}
