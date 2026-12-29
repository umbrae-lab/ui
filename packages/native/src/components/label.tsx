import { cva, type VariantProps } from 'class-variance-authority'
import { Text, type TextProps } from 'react-native'
import { cn } from '../lib/cn'
import { useUmiTheme } from '../provider/umi-native-provider'

const labelVariants = cva('font-medium text-foreground', {
  variants: {
    size: {
      sm: 'text-xs leading-4',
      default: 'text-sm leading-5',
      lg: 'text-base leading-6',
    },
  },
  defaultVariants: {
    size: 'default',
  },
})

export interface LabelProps extends TextProps, VariantProps<typeof labelVariants> {
  /** 是否显示必填星号标记。 */
  required?: boolean
  /** 禁用态降低不透明度。 */
  disabled?: boolean
  /** 错误校验态着色为 destructive。 */
  invalid?: boolean
}

export function Label({
  children,
  required = false,
  disabled = false,
  invalid = false,
  size = 'default',
  className,
  style,
  ...props
}: LabelProps) {
  const { colors } = useUmiTheme()

  return (
    <Text
      accessibilityRole="text"
      accessibilityState={{ disabled }}
      className={cn(
        labelVariants({ size }),
        invalid && 'text-destructive',
        disabled && 'opacity-50',
        className,
      )}
      style={[invalid ? { color: colors.destructive } : undefined, style]}
      {...props}
    >
      {children}
      {required ? (
        <Text className="text-destructive" style={{ color: colors.destructive }}>
          {' '}
          *
        </Text>
      ) : null}
    </Text>
  )
}
