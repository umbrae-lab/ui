import { cva, type VariantProps } from 'class-variance-authority'
import { StyleSheet, View, type ViewProps } from 'react-native'
import { cn } from '../lib/cn'
import { useUmiTheme } from '../provider/umi-native-provider'

export const surfaceVariants = cva('overflow-hidden', {
  variants: {
    variant: {
      default: 'bg-surface',
      secondary: 'bg-surface-secondary',
      tertiary: 'bg-surface-tertiary',
      transparent: 'bg-transparent',
    },
    radius: {
      none: 'rounded-none',
      md: 'rounded-md',
      lg: 'rounded-lg',
      '2xl': 'rounded-2xl',
    },
    bordered: {
      true: 'border border-border',
      false: '',
    },
    elevated: {
      true: 'shadow-sm',
      false: '',
    },
  },
  defaultVariants: {
    variant: 'default',
    radius: '2xl',
    bordered: false,
    elevated: false,
  },
})

export interface SurfaceProps extends ViewProps, VariantProps<typeof surfaceVariants> {
  bordered?: boolean
  elevated?: boolean
  radius?: 'none' | 'md' | 'lg' | '2xl'
}

export function Surface({
  variant = 'default',
  radius = '2xl',
  bordered = false,
  elevated = false,
  className,
  style,
  ...props
}: SurfaceProps) {
  const { isDark } = useUmiTheme()

  return (
    <View
      className={cn(surfaceVariants({ variant, radius, bordered, elevated }), className)}
      style={[elevated ? (isDark ? styles.elevatedDark : styles.elevatedLight) : undefined, style]}
      {...props}
    />
  )
}

const styles = StyleSheet.create({
  elevatedLight: {
    shadowColor: '#0f222e',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  elevatedDark: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.32,
    shadowRadius: 10,
    elevation: 4,
  },
})
