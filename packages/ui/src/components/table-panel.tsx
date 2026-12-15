import type { ReactNode } from 'react'
import { SearchInput } from '@umbrae-lab/ui/components/search-input'
import { Skeleton } from '@umbrae-lab/ui/components/skeleton'
import { Badge } from '@umbrae-lab/ui/components/badge'
import { cn } from '@umbrae-lab/ui/lib/utils'

interface TablePanelProps {
  title: ReactNode
  count?: number
  loading?: boolean
  search?: { value: string; onChange: (value: string) => void; placeholder?: string }
  actions?: ReactNode
  children: ReactNode
  className?: string
}

export function TablePanel({ title, count, loading, search, actions, children, className }: TablePanelProps) {
  return (
    <section className={cn('@container flex min-h-0 w-full min-w-0 flex-col gap-4', className)}>
      <div className="flex flex-wrap items-center gap-3">
        <div className="mr-auto flex items-center gap-2">
          <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
          {loading ? (
            <Skeleton className="h-5 w-7 rounded-full" />
          ) : (
            count !== undefined && (
              <Badge variant="secondary" className="tabular-nums">
                {count}
              </Badge>
            )
          )}
        </div>
        {search && (
          <div className="w-full @lg:w-56">
            <SearchInput
              aria-label={search.placeholder || '搜索记录'}
              placeholder={search.placeholder || '搜索记录'}
              value={search.value}
              onChange={(event) => search.onChange(event.target.value)}
              onClear={() => search.onChange('')}
            />
          </div>
        )}
        {actions}
      </div>
      {children}
    </section>
  )
}
