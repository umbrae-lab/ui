import { cva, type VariantProps } from 'class-variance-authority'
import type { ReactNode } from 'react'
import { Pressable, Text, View, type ViewProps } from 'react-native'
import { cn } from '../lib/cn'
import { CloseIcon } from '../primitives/icons'
import { useUmiTheme } from '../provider/umi-native-provider'
import type { UmiThemeColors } from '../theme/tokens'

export const badgeVariants = cva('flex-row items-center justify-center self-start border', {
  variants: {
    variant: {
      default: 'border-transparent bg-primary',
      soft: 'border-primary-border bg-primary-soft',
      secondary: 'border-transparent bg-secondary',
      outline: 'border-border bg-transparent',
      success: 'border-transparent bg-success-soft',
      warning: 'border-transparent bg-warning-soft',
      destructive: 'border-transparent bg-destructive',
    },
    size: {
      sm: 'min-h-5 px-2 py-0.5 gap-1',
      default: 'min-h-6 px-2.5 py-0.5 gap-1.5',
      lg: 'min-h-7 px-3 py-1 gap-1.5',
    },
    shape: {
      pill: 'rounded-full',
      rounded: 'rounded-md',
    },
  },
  defaultVariants: {
    variant: 'default',
    size: 'default',
    shape: 'pill',
  },
})

const badgeTextVariants = cva('font-medium', {
  variants: {
    variant: {
      default: 'text-primary-foreground',
      soft: 'text-primary-soft-foreground',
      secondary: 'text-secondary-foreground',
      outline: 'text-foreground',
      success: 'text-success-soft-foreground',
      warning: 'text-warning-soft-foreground',
      destructive: 'text-destructive-foreground',
    },
    size: {
      sm: 'text-[11px] leading-tight',
      default: 'text-xs leading-tight',
      lg: 'text-sm leading-tight',
    },
  },
  defaultVariants: {
    variant: 'default',
    size: 'default',
  },
})

type BadgeVariant = NonNullable<VariantProps<typeof badgeVariants>['variant']>
type BadgeSize = NonNullable<VariantProps<typeof badgeVariants>['size']>

const closeIconSizeMap: Record<BadgeSize, number> = {
  sm: 11,
  default: 12,
  lg: 14,
}

function getBadgeForegroundColor(variant: BadgeVariant, colors: UmiThemeColors): string {
  switch (variant) {
    case 'default':
      return colors.primaryForeground
    case 'soft':
      return colors.primarySoftForeground
    case 'secondary':
      return colors.secondaryForeground
    case 'outline':
      return colors.foreground
    case 'success':
      return colors.successSoftForeground
    case 'warning':
      return colors.warningSoftForeground
    case 'destructive':
      return colors.destructiveForeground
  }
}

export interface BadgeProps extends ViewProps, VariantProps<typeof badgeVariants> {
  /** 前置图标或自定义内容。 */
  startContent?: ReactNode
  /** 后置图标或自定义内容。 */
  endContent?: ReactNode
  /** 传入后显示可点击关闭按钮。 */
  onClose?: () => void
  /** 关闭按钮无障碍标签，默认「移除」。 */
  closeAccessibilityLabel?: string
  /** 字符串子元素的自定义文本样式类。 */
  textClassName?: string
}

export function Badge({
  variant = 'default',
  size = 'default',
  shape = 'pill',
  startContent,
  endContent,
  onClose,
  closeAccessibilityLabel = '移除',
  className,
  textClassName,
  children,
  ...props
}: BadgeProps) {
  const { colors } = useUmiTheme()
  const resolvedVariant: BadgeVariant = variant ?? 'default'
  const resolvedSize: BadgeSize = size ?? 'default'
  const foregroundColor = getBadgeForegroundColor(resolvedVariant, colors)

  const content =
    typeof children === 'string' || typeof children === 'number' ? (
      <Text
        numberOfLines={1}
        className={cn(
          badgeTextVariants({ variant: resolvedVariant, size: resolvedSize }),
          textClassName,
        )}
      >
        {children}
      </Text>
    ) : (
      children
    )

  return (
    <View
      className={cn(
        badgeVariants({ variant: resolvedVariant, size: resolvedSize, shape }),
        className,
      )}
      {...props}
    >
      {startContent}
      {content}
      {endContent}
      {onClose ? (
        <Pressable
          onPress={onClose}
          hitSlop={6}
          accessibilityRole="button"
          accessibilityLabel={closeAccessibilityLabel}
          className="items-center justify-center rounded-full p-0.5 active:opacity-70"
        >
          <CloseIcon
            size={closeIconSizeMap[resolvedSize]}
            color={foregroundColor}
            strokeWidth={2.2}
          />
        </Pressable>
      ) : null}
    </View>
  )
}

export const Chip = Badge
export type ChipProps = BadgeProps
