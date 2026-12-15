import type { ReactNode } from 'react'
import { cn } from '@umbrae-lab/ui/lib/utils'

interface StatisticProps {
  label: ReactNode
  value: ReactNode
  unit?: ReactNode
  icon?: ReactNode
  description?: ReactNode
  className?: string
}

export function Statistic({ label, value, unit, icon, description, className }: StatisticProps) {
  return (
    <dl className={cn('min-w-0 rounded-xl border bg-card p-5 text-card-foreground shadow-xs', className)}>
      <dt className="flex items-center justify-between gap-2 text-sm font-medium text-muted-foreground">
        {label}
        {icon}
      </dt>
      <dd className="mt-2 flex flex-wrap items-baseline gap-x-2 text-3xl font-semibold tracking-tight tabular-nums">
        {value}
        {unit && <span className="text-sm font-normal text-muted-foreground">{unit}</span>}
      </dd>
      {description && <dd className="mt-2 text-xs text-muted-foreground">{description}</dd>}
    </dl>
  )
}
