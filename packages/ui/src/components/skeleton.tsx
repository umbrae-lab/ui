import type { ComponentProps } from 'react'
import { Loader2Icon } from 'lucide-react'
import { cn } from '@umbrae-lab/ui/lib/utils'

type SkeletonProps = ComponentProps<'div'> & {
  animation?: 'shimmer' | 'pulse' | 'none'
  loading?: boolean
}

function Skeleton({ animation = 'shimmer', loading = true, className, children, ...props }: SkeletonProps) {
  if (!loading) return children
  return (
    <div
      {...props}
      data-slot="skeleton"
      data-animation={animation}
      aria-hidden="true"
      inert
      className={cn(
        'relative overflow-hidden rounded-md bg-foreground/8',
        animation === 'pulse' && 'motion-safe:animate-pulse',
        className,
      )}
    >
      {children != null && <div className="invisible">{children}</div>}
    </div>
  )
}

function Spinner({ className, ...props }: ComponentProps<'svg'>) {
  return (
    <Loader2Icon
      role="status"
      aria-label="Loading"
      data-slot="spinner"
      className={cn('size-4 motion-safe:animate-spin', className)}
      {...props}
    />
  )
}

export { Skeleton, Spinner }
