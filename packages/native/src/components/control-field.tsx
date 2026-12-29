import { createContext, type ReactNode, useContext, useMemo } from 'react'
import {
  type GestureResponderEvent,
  type StyleProp,
  Text,
  type TextProps,
  View,
  type ViewProps,
  type ViewStyle,
} from 'react-native'
import { cn } from '../lib/cn'
import { type FeedbackVariant, PressableFeedback } from '../primitives/pressable-feedback'
import { useUmiTheme } from '../provider/umi-native-provider'

interface ControlFieldContextValue {
  disabled: boolean
}

const ControlFieldContext = createContext<ControlFieldContextValue>({ disabled: false })

export interface ControlFieldProps {
  /** 右侧控件插槽（如 Switch、Checkbox 等）。 */
  control?: ReactNode
  /** 便捷主标题；亦可搭配 <ControlFieldContent> 与 <ControlFieldTitle> 使用。 */
  title?: ReactNode
  /** 便捷辅助说明；亦可搭配 <ControlFieldDescription> 使用。 */
  description?: ReactNode
  /** 整行按压回调。 */
  onPress?: (event: GestureResponderEvent) => void
  /** 禁用整行交互。 */
  disabled?: boolean
  /** 行样式变体：默认紧凑行或带边框卡片行。 */
  variant?: 'default' | 'card'
  /** 按压反馈类型，默认高光。 */
  feedback?: FeedbackVariant
  children?: ReactNode
  className?: string
  style?: StyleProp<ViewStyle>
  accessibilityLabel?: string
  testID?: string
}

export function ControlField({
  control,
  title,
  description,
  onPress,
  disabled = false,
  variant = 'default',
  feedback = 'highlight',
  children,
  className,
  style,
  accessibilityLabel,
  testID,
}: ControlFieldProps) {
  const { colors } = useUmiTheme()

  const contextValue = useMemo<ControlFieldContextValue>(() => ({ disabled }), [disabled])
  const isInteractive = Boolean(onPress) && !disabled

  const content = (
    <>
      {title !== undefined || description !== undefined ? (
        <ControlFieldContent>
          {title !== undefined && title !== null ? (
            <ControlFieldTitle>{title}</ControlFieldTitle>
          ) : null}
          {description !== undefined && description !== null ? (
            <ControlFieldDescription>{description}</ControlFieldDescription>
          ) : null}
        </ControlFieldContent>
      ) : null}
      {children}
      {control !== undefined && control !== null ? (
        <View className="shrink-0 items-center justify-center">{control}</View>
      ) : null}
    </>
  )

  const rowClasses = cn(
    'w-full flex-row items-center justify-between gap-3 rounded-2xl',
    variant === 'card' ? 'border border-border bg-surface px-4 py-3.5' : 'px-3 py-2.5',
    disabled && 'opacity-50',
    className,
  )

  const variantStyle: ViewStyle | undefined =
    variant === 'card' ? { backgroundColor: colors.surface, borderColor: colors.border } : undefined

  return (
    <ControlFieldContext.Provider value={contextValue}>
      {onPress ? (
        <PressableFeedback
          testID={testID}
          disabled={disabled}
          onPress={onPress}
          feedback={isInteractive ? feedback : 'none'}
          accessibilityRole="button"
          accessibilityLabel={accessibilityLabel ?? (typeof title === 'string' ? title : undefined)}
          accessibilityState={{ disabled }}
          className={rowClasses}
          style={[variantStyle, style]}
        >
          {content}
        </PressableFeedback>
      ) : (
        <View testID={testID} className={rowClasses} style={[variantStyle, style]}>
          {content}
        </View>
      )}
    </ControlFieldContext.Provider>
  )
}

export interface ControlFieldContentProps extends ViewProps {}

export function ControlFieldContent({ className, ...props }: ControlFieldContentProps) {
  return <View className={cn('flex-1 gap-0.5', className)} {...props} />
}

export interface ControlFieldTitleProps extends TextProps {}

export function ControlFieldTitle({ className, style, ...props }: ControlFieldTitleProps) {
  const { colors } = useUmiTheme()
  const { disabled } = useContext(ControlFieldContext)

  return (
    <Text
      className={cn(
        'text-sm font-medium leading-5 text-foreground',
        disabled && 'opacity-70',
        className,
      )}
      style={[{ color: colors.foreground }, style]}
      {...props}
    />
  )
}

export interface ControlFieldDescriptionProps extends TextProps {}

export function ControlFieldDescription({
  className,
  style,
  ...props
}: ControlFieldDescriptionProps) {
  const { colors } = useUmiTheme()

  return (
    <Text
      className={cn('text-xs leading-4 text-muted-foreground', className)}
      style={[{ color: colors.mutedForeground }, style]}
      {...props}
    />
  )
}
