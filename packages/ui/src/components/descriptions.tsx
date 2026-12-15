import type { ReactNode } from 'react'
import { Skeleton } from '@umbrae-lab/ui/components/skeleton'
import { cn } from '@umbrae-lab/ui/lib/utils'

interface DescriptionsProps {
  items: readonly { label: string; value: ReactNode; fullWidth?: boolean }[]
  columns?: 1 | 2 | 3
  loading?: boolean
  className?: string
}

export function Descriptions({ items, columns = 2, loading, className }: DescriptionsProps) {
  return (
    <div className={cn('@container w-full min-w-0', className)}>
      <dl
        aria-busy={loading}
        className={cn(
          'grid gap-px overflow-hidden rounded-lg border bg-separator text-sm',
          columns >= 2 && '@md:grid-cols-2',
          columns === 3 && '@3xl:grid-cols-3',
        )}
      >
        {items.map((item) => (
          <div
            className={cn(
              'grid min-w-0 grid-cols-[minmax(5rem,30cqi)_1fr] bg-card',
              columns >= 2 && '@md:grid-cols-[minmax(5rem,15cqi)_1fr]',
              columns === 3 && '@3xl:grid-cols-[minmax(5rem,10cqi)_1fr]',
              item.fullWidth && 'col-span-full',
            )}
            key={item.label}
          >
            <dt className="bg-muted/60 px-3 py-2.5 wrap-anywhere text-muted-foreground">{item.label}</dt>
            <dd className="min-w-0 px-3 py-2.5 whitespace-normal wrap-anywhere text-card-foreground">
              {loading ? <Skeleton className="my-1 h-3 w-2/3 max-w-40" /> : (item.value ?? '—')}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
