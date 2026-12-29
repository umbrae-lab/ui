import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '../lib/cn'
import { CloseIcon } from '../primitives/icons'
import { PressableFeedback, type PressableFeedbackProps } from '../primitives/pressable-feedback'
import { useUmiTheme } from '../provider/umi-native-provider'
import type { UmiThemeColors } from '../theme/tokens'

const closeButtonVariants = cva('rounded-full items-center justify-center', {
  variants: {
    variant: {
      ghost: 'bg-transparent',
      secondary: 'bg-secondary',
      outline: 'border border-border bg-background',
    },
    size: {
      sm: 'w-7 h-7',
      default: 'w-9 h-9',
      lg: 'w-11 h-11',
    },
  },
  defaultVariants: {
    variant: 'ghost',
    size: 'default',
  },
})

type CloseButtonVariant = NonNullable<VariantProps<typeof closeButtonVariants>['variant']>
type CloseButtonSize = NonNullable<VariantProps<typeof closeButtonVariants>['size']>

const closeIconSizeMap: Record<CloseButtonSize, number> = {
  sm: 14,
  default: 16,
  lg: 20,
}

function getCloseIconColor(variant: CloseButtonVariant, colors: UmiThemeColors): string {
  switch (variant) {
    case 'ghost':
      return colors.mutedForeground
    case 'secondary':
      return colors.secondaryForeground
    case 'outline':
      return colors.foreground
  }
}

export interface CloseButtonProps
  extends Omit<PressableFeedbackProps, 'children'>,
    VariantProps<typeof closeButtonVariants> {
  /** 禁用态别名，与 disabled 等效。 */
  isDisabled?: boolean
  /** 自定义图标颜色。 */
  iconColor?: string
  /** 自定义图标尺寸。 */
  iconSize?: number
}

export function CloseButton({
  variant = 'ghost',
  size = 'default',
  isDisabled,
  disabled,
  iconColor,
  iconSize,
  className,
  accessibilityLabel = '关闭',
  accessibilityRole = 'button',
  accessibilityState,
  hitSlop = 6,
  feedback = 'scale-highlight',
  scaleTo = 0.92,
  ...props
}: CloseButtonProps) {
  const { colors } = useUmiTheme()
  const resolvedVariant: CloseButtonVariant = variant ?? 'ghost'
  const resolvedSize: CloseButtonSize = size ?? 'default'
  const resolvedDisabled = Boolean(disabled || isDisabled)
  const resolvedIconColor = iconColor ?? getCloseIconColor(resolvedVariant, colors)
  const resolvedIconSize = iconSize ?? closeIconSizeMap[resolvedSize]

  return (
    <PressableFeedback
      disabled={resolvedDisabled}
      hitSlop={hitSlop}
      feedback={feedback}
      scaleTo={scaleTo}
      highlightColor={colors.foreground}
      highlightOpacity={0.08}
      accessibilityRole={accessibilityRole}
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: resolvedDisabled, ...accessibilityState }}
      className={cn(
        closeButtonVariants({ variant: resolvedVariant, size: resolvedSize }),
        className,
      )}
      {...props}
    >
      <CloseIcon size={resolvedIconSize} color={resolvedIconColor} />
    </PressableFeedback>
  )
}
