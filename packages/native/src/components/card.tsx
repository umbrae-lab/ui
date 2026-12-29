import { cva, type VariantProps } from 'class-variance-authority'
import { StyleSheet, Text, type TextProps, View, type ViewProps } from 'react-native'
import { cn } from '../lib/cn'
import { useUmiTheme } from '../provider/umi-native-provider'

export const cardVariants = cva('flex flex-col gap-5 rounded-2xl py-5 overflow-hidden', {
  variants: {
    variant: {
      default: 'bg-card border border-border',
      secondary: 'bg-surface-secondary',
      outline: 'bg-transparent border border-border',
      elevated: 'bg-card border border-border/70 shadow-sm',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
})

export interface CardProps extends ViewProps, VariantProps<typeof cardVariants> {}

export function Card({ variant = 'default', className, style, ...props }: CardProps) {
  const { isDark } = useUmiTheme()
  const isElevated = variant === 'elevated'

  return (
    <View
      className={cn(cardVariants({ variant }), className)}
      style={[
        isElevated ? (isDark ? styles.elevatedDark : styles.elevatedLight) : undefined,
        style,
      ]}
      {...props}
    />
  )
}

export function CardHeader({ className, ...props }: ViewProps) {
  return <View className={cn('flex flex-col gap-1.5 px-5', className)} {...props} />
}

export function CardTitle({ className, ...props }: TextProps) {
  return (
    <Text
      className={cn('text-base font-semibold leading-snug text-card-foreground', className)}
      {...props}
    />
  )
}

export function CardDescription({ className, ...props }: TextProps) {
  return (
    <Text className={cn('text-sm leading-relaxed text-muted-foreground', className)} {...props} />
  )
}

export function CardBody({ className, ...props }: ViewProps) {
  return <View className={cn('px-5', className)} {...props} />
}

export const CardContent = CardBody

export function CardFooter({ className, ...props }: ViewProps) {
  return <View className={cn('flex flex-row items-center gap-2 px-5', className)} {...props} />
}

const styles = StyleSheet.create({
  elevatedLight: {
    shadowColor: '#0f222e',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  elevatedDark: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.36,
    shadowRadius: 12,
    elevation: 4,
  },
})
