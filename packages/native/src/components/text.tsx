import { cva, type VariantProps } from 'class-variance-authority'
import { Text as RNText, type TextProps as RNTextProps } from 'react-native'
import { cn } from '../lib/cn'

export const textVariants = cva('text-foreground', {
  variants: {
    variant: {
      h1: 'text-3xl font-bold tracking-tight leading-tight text-foreground',
      h2: 'text-2xl font-semibold tracking-tight leading-snug text-foreground',
      h3: 'text-xl font-semibold tracking-tight leading-snug text-foreground',
      h4: 'text-lg font-semibold leading-snug text-foreground',
      body: 'text-base font-normal leading-relaxed text-foreground',
      lead: 'text-lg font-normal leading-relaxed text-muted-foreground',
      muted: 'text-sm font-normal leading-normal text-muted-foreground',
      caption: 'text-xs font-normal leading-normal text-muted-foreground',
      code: 'font-mono text-sm leading-normal text-foreground bg-surface-secondary px-1.5 py-0.5 rounded-md',
    },
  },
  defaultVariants: {
    variant: 'body',
  },
})

export interface UmiTextProps extends RNTextProps, VariantProps<typeof textVariants> {}

const headingVariants = new Set(['h1', 'h2', 'h3', 'h4'])

export function Text({ variant = 'body', className, accessibilityRole, ...props }: UmiTextProps) {
  const resolvedRole =
    accessibilityRole ?? (variant && headingVariants.has(variant) ? 'header' : undefined)

  return (
    <RNText
      accessibilityRole={resolvedRole}
      className={cn(textVariants({ variant }), className)}
      {...props}
    />
  )
}
