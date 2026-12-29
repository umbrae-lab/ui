import { cva, type VariantProps } from 'class-variance-authority'
import { createContext, type ReactNode, useContext } from 'react'
import { Text, type TextProps, View, type ViewProps } from 'react-native'
import { cn } from '../lib/cn'
import { AlertCircleIcon, AlertTriangleIcon, CheckCircleIcon, InfoIcon } from '../primitives/icons'
import { useUmiTheme } from '../provider/umi-native-provider'

export const alertVariants = cva(
  'w-full flex-row items-start gap-3 rounded-2xl border px-4 py-3.5',
  {
    variants: {
      variant: {
        default: 'border-border bg-card',
        info: 'border-primary-border bg-primary-soft',
        success: 'border-success-border bg-success-soft',
        warning: 'border-warning-border bg-warning-soft',
        destructive: 'border-destructive-border bg-destructive-soft',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
)

export type AlertVariant = NonNullable<VariantProps<typeof alertVariants>['variant']>

const AlertContext = createContext<AlertVariant>('default')

const TITLE_CLASSES: Record<AlertVariant, string> = {
  default: 'text-card-foreground',
  info: 'text-primary-soft-foreground',
  success: 'text-success-soft-foreground',
  warning: 'text-warning-soft-foreground',
  destructive: 'text-destructive-soft-foreground',
}

const DESCRIPTION_CLASSES: Record<AlertVariant, string> = {
  default: 'text-muted-foreground',
  info: 'text-primary-soft-foreground/90',
  success: 'text-success-soft-foreground/90',
  warning: 'text-warning-soft-foreground/90',
  destructive: 'text-destructive-soft-foreground/90',
}

export interface AlertProps extends ViewProps, VariantProps<typeof alertVariants> {
  /** 自定义图标；传入 `null` 可隐藏默认语义图标。 */
  icon?: ReactNode | null
  /** 便捷标题属性，也可使用 `<AlertTitle>` 组合。 */
  title?: ReactNode
  /** 便捷描述属性，也可使用 `<AlertDescription>` 组合。 */
  description?: ReactNode
  /** 右侧或底部的补充操作区域。 */
  action?: ReactNode
  children?: ReactNode
}

export function Alert({
  variant = 'default',
  icon,
  title,
  description,
  action,
  className,
  style,
  children,
  ...props
}: AlertProps) {
  const { colors } = useUmiTheme()
  const resolvedVariant: AlertVariant = variant ?? 'default'

  const surfaceStyle = getAlertSurfaceStyle(resolvedVariant, colors)
  const resolvedIcon =
    icon === null ? null : icon !== undefined ? icon : renderDefaultIcon(resolvedVariant, colors)

  return (
    <AlertContext.Provider value={resolvedVariant}>
      <View
        accessible
        accessibilityRole="alert"
        className={cn(alertVariants({ variant: resolvedVariant }), className)}
        style={[surfaceStyle, style]}
        {...props}
      >
        {resolvedIcon !== null ? <View className="mt-0.5 shrink-0">{resolvedIcon}</View> : null}
        <View className="min-w-0 flex-1 gap-1">
          {title !== undefined ? (
            typeof title === 'string' || typeof title === 'number' ? (
              <AlertTitle>{title}</AlertTitle>
            ) : (
              title
            )
          ) : null}
          {description !== undefined ? (
            typeof description === 'string' || typeof description === 'number' ? (
              <AlertDescription>{description}</AlertDescription>
            ) : (
              description
            )
          ) : null}
          {children}
        </View>
        {action !== undefined ? <View className="shrink-0 self-center">{action}</View> : null}
      </View>
    </AlertContext.Provider>
  )
}

export interface AlertTitleProps extends TextProps {}

export function AlertTitle({ className, style, ...props }: AlertTitleProps) {
  const variant = useContext(AlertContext)
  const { colors } = useUmiTheme()
  const textColor = getAlertTextColor(variant, colors, 'title')

  return (
    <Text
      className={cn('text-sm font-semibold leading-5', TITLE_CLASSES[variant], className)}
      style={[{ color: textColor }, style]}
      {...props}
    />
  )
}

export interface AlertDescriptionProps extends TextProps {}

export function AlertDescription({ className, style, ...props }: AlertDescriptionProps) {
  const variant = useContext(AlertContext)
  const { colors } = useUmiTheme()
  const textColor = getAlertTextColor(variant, colors, 'description')

  return (
    <Text
      className={cn('text-sm leading-5', DESCRIPTION_CLASSES[variant], className)}
      style={[{ color: textColor, opacity: variant === 'default' ? 1 : 0.9 }, style]}
      {...props}
    />
  )
}

function renderDefaultIcon(
  variant: AlertVariant,
  colors: ReturnType<typeof useUmiTheme>['colors'],
) {
  switch (variant) {
    case 'info':
      return <InfoIcon size={18} color={colors.primary} />
    case 'success':
      return <CheckCircleIcon size={18} color={colors.success} />
    case 'warning':
      return <AlertTriangleIcon size={18} color={colors.warning} />
    case 'destructive':
      return <AlertCircleIcon size={18} color={colors.destructive} />
    default:
      return <InfoIcon size={18} color={colors.mutedForeground} />
  }
}

function getAlertSurfaceStyle(
  variant: AlertVariant,
  colors: ReturnType<typeof useUmiTheme>['colors'],
) {
  switch (variant) {
    case 'info':
      return { backgroundColor: colors.primarySoft, borderColor: colors.primaryBorder }
    case 'success':
      return { backgroundColor: colors.successSoft, borderColor: colors.successBorder }
    case 'warning':
      return { backgroundColor: colors.warningSoft, borderColor: colors.warningBorder }
    case 'destructive':
      return { backgroundColor: colors.destructiveSoft, borderColor: colors.destructiveBorder }
    default:
      return { backgroundColor: colors.card, borderColor: colors.border }
  }
}

function getAlertTextColor(
  variant: AlertVariant,
  colors: ReturnType<typeof useUmiTheme>['colors'],
  slot: 'title' | 'description',
) {
  switch (variant) {
    case 'info':
      return colors.primarySoftForeground
    case 'success':
      return colors.successSoftForeground
    case 'warning':
      return colors.warningSoftForeground
    case 'destructive':
      return colors.destructiveSoftForeground
    default:
      return slot === 'title' ? colors.cardForeground : colors.mutedForeground
  }
}
