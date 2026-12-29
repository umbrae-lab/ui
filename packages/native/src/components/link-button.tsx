import { cva, type VariantProps } from 'class-variance-authority'
import type { ReactNode } from 'react'
import { type GestureResponderEvent, Linking, Text } from 'react-native'
import { cn } from '../lib/cn'
import { ExternalLinkIcon } from '../primitives/icons'
import { PressableFeedback, type PressableFeedbackProps } from '../primitives/pressable-feedback'
import { useUmiTheme } from '../provider/umi-native-provider'
import type { UmiThemeColors } from '../theme/tokens'

const linkTextVariants = cva('font-medium', {
  variants: {
    variant: {
      primary: 'text-primary',
      foreground: 'text-foreground',
      muted: 'text-muted-foreground',
    },
    size: {
      sm: 'text-xs',
      default: 'text-sm',
      lg: 'text-base',
    },
    underline: {
      none: 'no-underline',
      always: 'underline',
    },
  },
  defaultVariants: {
    variant: 'primary',
    size: 'default',
    underline: 'none',
  },
})

type LinkButtonVariant = NonNullable<VariantProps<typeof linkTextVariants>['variant']>
type LinkButtonSize = NonNullable<VariantProps<typeof linkTextVariants>['size']>

const externalIconSizeMap: Record<LinkButtonSize, number> = {
  sm: 12,
  default: 14,
  lg: 16,
}

function getLinkColor(variant: LinkButtonVariant, colors: UmiThemeColors): string {
  switch (variant) {
    case 'primary':
      return colors.primary
    case 'foreground':
      return colors.foreground
    case 'muted':
      return colors.mutedForeground
  }
}

export interface LinkButtonProps
  extends Omit<PressableFeedbackProps, 'children'>,
    VariantProps<typeof linkTextVariants> {
  children?: ReactNode
  /** 点击后通过 Linking.openURL 打开目标地址。 */
  href?: string
  /** 显示外部链接图标。 */
  external?: boolean
  /** 禁用态别名，与 disabled 等效。 */
  isDisabled?: boolean
  /** 字符串子元素的自定义文本样式类。 */
  textClassName?: string
}

export function LinkButton({
  variant = 'primary',
  size = 'default',
  underline = 'none',
  href,
  external = false,
  isDisabled,
  disabled,
  className,
  textClassName,
  children,
  onPress,
  feedback = 'scale',
  scaleTo = 0.97,
  accessibilityRole = 'link',
  accessibilityState,
  hitSlop = 4,
  ...props
}: LinkButtonProps) {
  const { colors } = useUmiTheme()
  const resolvedVariant: LinkButtonVariant = variant ?? 'primary'
  const resolvedSize: LinkButtonSize = size ?? 'default'
  const resolvedUnderline = underline ?? 'none'
  const resolvedDisabled = Boolean(disabled || isDisabled)
  const iconColor = getLinkColor(resolvedVariant, colors)

  const handlePress = (event: GestureResponderEvent) => {
    onPress?.(event)
    if (href) {
      void Linking.openURL(href).catch(() => {})
    }
  }

  const content =
    typeof children === 'string' || typeof children === 'number' ? (
      <Text
        className={cn(
          linkTextVariants({
            variant: resolvedVariant,
            size: resolvedSize,
            underline: resolvedUnderline,
          }),
          textClassName,
        )}
      >
        {children}
      </Text>
    ) : (
      children
    )

  return (
    <PressableFeedback
      disabled={resolvedDisabled}
      feedback={feedback}
      scaleTo={scaleTo}
      hitSlop={hitSlop}
      onPress={handlePress}
      accessibilityRole={accessibilityRole}
      accessibilityState={{ disabled: resolvedDisabled, ...accessibilityState }}
      className={cn('flex-row items-center gap-1 self-start', className)}
      {...props}
    >
      {content}
      {external ? (
        <ExternalLinkIcon size={externalIconSizeMap[resolvedSize]} color={iconColor} />
      ) : null}
    </PressableFeedback>
  )
}
