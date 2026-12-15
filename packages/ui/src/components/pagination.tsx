import { ChevronLeft, ChevronRight, Ellipsis } from 'lucide-react'
import { Button } from '@umbrae-lab/ui/components/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@umbrae-lab/ui/components/select'
import { pageItems, pageRange } from '@umbrae-lab/ui/lib/table'
import { cn } from '@umbrae-lab/ui/lib/utils'

export interface PaginationProps {
  page: number
  pageSize: number
  total: number
  pageSizes?: readonly number[]
  onPageChange: (page: number, pageSize: number) => void
  size?: 'sm' | 'md' | 'lg'
  showSummary?: boolean
  simple?: boolean
  disabled?: boolean
}

const sizes = {
  sm: 'text-xs [--page-size:1.75rem] [--page-icon:0.875rem]',
  md: 'text-sm [--page-size:2rem] [--page-icon:1rem]',
  lg: 'text-base [--page-size:2.25rem] [--page-icon:1.125rem]',
}

const linkClass =
  'h-(--page-size) w-auto min-w-(--page-size) rounded-full px-1 text-[length:inherit] transition-colors hover:bg-foreground/8 dark:hover:bg-foreground/8 motion-safe:active:scale-95'

export function Pagination({
  page,
  pageSize,
  total,
  pageSizes,
  onPageChange,
  size = 'md',
  showSummary = true,
  simple = false,
  disabled,
}: PaginationProps) {
  const { current, pages, start, end } = pageRange(total, pageSize, page)
  const options = pageSizes?.length
    ? [...new Set([...pageSizes, pageSize])].filter((n) => n > 0).sort((a, b) => a - b)
    : []

  // 窄容器只展示连续的三个页码，首尾页附近向另一侧补足。
  const compactStart = Math.max(1, Math.min(current - 1, pages - 2))
  const hideInCompact = pages >= 1000 ? '@max-[36rem]:hidden' : '@max-[20.5rem]:hidden'

  function navigation(direction: 'previous' | 'next') {
    const previous = direction === 'previous'
    const label = previous ? '上一页' : '下一页'
    const Icon = previous ? ChevronLeft : ChevronRight
    return (
      <Button
        type="button"
        size="icon-sm"
        variant="ghost"
        aria-label={label}
        disabled={disabled || (previous ? current === 1 : current === pages)}
        className={cn(
          linkClass,
          'gap-1.5',
          previous ? 'flex-row' : 'flex-row-reverse',
          simple ? 'px-3' : '@min-[46rem]:px-2.5',
        )}
        onClick={() => onPageChange(current + (previous ? -1 : 1), pageSize)}
      >
        <Icon aria-hidden="true" className="size-(--page-icon) rtl:rotate-180" />
        <span className={simple ? undefined : 'hidden @min-[46rem]:inline'}>{label}</span>
      </Button>
    )
  }

  return (
    <nav
      aria-label="分页"
      data-slot="pagination"
      data-size={size}
      className={cn(
        '@container flex w-full min-w-0 flex-wrap items-center justify-center gap-x-4 gap-y-2 tabular-nums',
        sizes[size],
      )}
    >
      {(showSummary || options.length > 0) && (
        <div className="flex flex-auto flex-wrap items-center justify-between gap-x-4 gap-y-1 @min-[40rem]:justify-start">
          {showSummary && (
            <span
              data-slot="pagination-summary"
              className="text-muted-foreground"
              aria-live="polite"
              aria-atomic="true"
            >
              {total ? `${start + 1}–${end}，` : ''}共 {total} 条
            </span>
          )}
          {options.length > 0 && (
            <Select
              disabled={disabled}
              value={String(pageSize)}
              onValueChange={(value) => onPageChange(1, Number(value))}
            >
              <SelectTrigger
                size="sm"
                variant="secondary"
                aria-label="每页条数"
                className="gap-1.5 rounded-full bg-foreground/5 px-2.5 text-[length:inherit] data-[size=sm]:h-(--page-size)"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {options.map((n) => (
                  <SelectItem key={n} value={String(n)}>
                    每页 {n} 条
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>
      )}
      <div
        data-slot="pagination-content"
        className="flex max-w-full items-center justify-center gap-1 @min-[20.5rem]:gap-0 @min-[23rem]:gap-1"
      >
        {navigation('previous')}
        {!simple &&
          pageItems(current, pages).map((item) => {
            if (typeof item !== 'number') {
              return (
                <span
                  key={item}
                  aria-hidden="true"
                  className={cn('grid size-(--page-size) place-items-center text-muted-foreground', hideInCompact)}
                >
                  <Ellipsis className="size-(--page-icon)" />
                </span>
              )
            }

            const active = item === current
            return (
              <Button
                key={item}
                type="button"
                size="icon-sm"
                variant="ghost"
                aria-label={`第 ${item} 页`}
                aria-current={active ? 'page' : undefined}
                disabled={disabled}
                className={cn(
                  linkClass,
                  active && 'bg-foreground/12 font-semibold',
                  (item < compactStart || item > compactStart + 2) && hideInCompact,
                )}
                onClick={() => {
                  if (!active) onPageChange(item, pageSize)
                }}
              >
                {item}
              </Button>
            )
          })}
        {navigation('next')}
      </div>
    </nav>
  )
}
