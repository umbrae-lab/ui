import { useState, type Key, type ReactNode } from 'react'
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronRight } from 'lucide-react'
import { Button } from '@umbrae-lab/ui/components/button'
import { Pagination, type PaginationProps } from '@umbrae-lab/ui/components/pagination'
import { Skeleton } from '@umbrae-lab/ui/components/skeleton'
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from '@umbrae-lab/ui/components/table'
import { nextSort, tableRows, type TableSort } from '@umbrae-lab/ui/lib/table'
import { cn } from '@umbrae-lab/ui/lib/utils'

export interface DataColumn<T> {
  key: string
  title: ReactNode
  cell: (row: T) => ReactNode
  compare?: (a: T, b: T) => number
  className?: string
  width?: number | string
}

export interface DataTableProps<T> {
  label: string
  rows: readonly T[]
  columns: readonly DataColumn<T>[]
  rowKey: (row: T) => Key
  minWidth?: number
  canExpand?: (row: T) => boolean
  expandedContent?: (row: T) => ReactNode
  pagination?: Omit<PaginationProps, 'total'> & { total?: number }
  loading?: boolean
  skeletonRows?: number
  empty?: ReactNode
  error?: ReactNode
  className?: string
  scrollClassName?: string
}

function RecordRows<T>({
  row,
  columns,
  expandedContent,
  canExpand,
}: Pick<DataTableProps<T>, 'columns' | 'expandedContent' | 'canExpand'> & { row: T }) {
  const expandable = canExpand?.(row) ?? true
  const [expanded, setExpanded] = useState(false)
  return (
    <>
      <TableRow>
        {expandedContent && (
          <TableCell className="w-10 pr-0 pl-2">
            {expandable && (
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-expanded={expanded}
                aria-label={expanded ? '收起详情' : '展开详情'}
                onClick={() => setExpanded(!expanded)}
              >
                <ChevronRight className={cn('transition-transform', expanded && 'rotate-90')} />
              </Button>
            )}
          </TableCell>
        )}
        {columns.map((column) => (
          <TableCell key={column.key} className={column.className}>
            {column.cell(row)}
          </TableCell>
        ))}
      </TableRow>
      {expanded && expandable && expandedContent && (
        <TableRow>
          <TableCell colSpan={columns.length + 1} className="bg-muted/30 px-5 py-4 whitespace-normal">
            {expandedContent(row)}
          </TableCell>
        </TableRow>
      )}
    </>
  )
}

/** compare 作用于传入的记录。服务端分页传入 total，本地分页省略 total。 */
export function DataTable<T>({
  label,
  rows,
  columns,
  rowKey,
  expandedContent,
  canExpand,
  minWidth,
  pagination,
  loading,
  skeletonRows = 8,
  empty,
  error,
  className,
  scrollClassName,
}: DataTableProps<T>) {
  const [sort, setSort] = useState<TableSort | null>(null)
  const visible = tableRows(rows, sort, columns, pagination)
  const initialLoading = loading && !rows.length && !error
  const placeholder = error || (!rows.length && (empty ?? '暂无记录'))
  return (
    <div
      className={cn(
        'flex min-h-0 w-full min-w-0 flex-col overflow-hidden rounded-xl bg-muted text-card-foreground',
        className,
      )}
    >
      {loading && (
        <span role="status" className="sr-only">
          {initialLoading ? '正在加载' : '正在刷新'}
        </span>
      )}
      <Table
        style={{ minWidth }}
        aria-label={label}
        aria-busy={loading}
        containerClassName={cn('@container', scrollClassName)}
      >
        <TableHeader className="sticky top-0 z-10">
          <TableRow>
            {expandedContent && <TableHead aria-label="详情" />}
            {columns.map((column) => {
              const direction = sort?.key === column.key ? sort.direction : 'none'
              const Icon = direction === 'none' ? ArrowUpDown : direction === 'ascending' ? ArrowUp : ArrowDown
              return (
                <TableHead
                  key={column.key}
                  style={{ width: column.width }}
                  className={column.className}
                  scope="col"
                  aria-sort={column.compare ? direction : undefined}
                >
                  {column.compare ? (
                    <button
                      type="button"
                      className="inline-flex items-center gap-1.5 rounded-sm hover:text-foreground"
                      onClick={() => {
                        setSort(nextSort(sort, column.key))
                        if (pagination && pagination.total === undefined && pagination.page !== 1)
                          pagination.onPageChange(1, pagination.pageSize)
                      }}
                    >
                      {column.title}
                      <Icon className={cn('size-3.5', direction !== 'none' && 'text-primary')} />
                    </button>
                  ) : (
                    column.title
                  )}
                </TableHead>
              )
            })}
          </TableRow>
        </TableHeader>
        <TableBody
          className={
            initialLoading ? 'motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-200' : undefined
          }
        >
          {initialLoading ? (
            Array.from({ length: Math.min(skeletonRows, pagination?.pageSize ?? skeletonRows) }, (_, row) => (
              <TableRow key={row} aria-hidden="true" className="h-[61px] hover:bg-transparent">
                {expandedContent && (
                  <TableCell className="w-10 pr-0 pl-2">
                    <Skeleton className="size-4" />
                  </TableCell>
                )}
                {columns.map((column, index) => (
                  <TableCell key={column.key}>
                    <Skeleton
                      className={cn('h-3.5 max-w-40 rounded-full', ['w-3/4', 'w-2/3', 'w-1/2'][(row + index) % 3])}
                    />
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : placeholder ? (
            <TableRow>
              <TableCell
                colSpan={columns.length + Number(!!expandedContent)}
                className="px-0 py-10 text-center whitespace-normal text-muted-foreground"
              >
                <div className="sticky left-0 w-[100cqw] px-3">{placeholder}</div>
              </TableCell>
            </TableRow>
          ) : (
            visible.map((row) => (
              <RecordRows
                key={rowKey(row)}
                row={row}
                columns={columns}
                expandedContent={expandedContent}
                canExpand={canExpand}
              />
            ))
          )}
        </TableBody>
      </Table>
      {pagination && (
        <div className="shrink-0 px-4 pt-1.5 pb-2.5">
          {initialLoading ? (
            <div aria-hidden="true" className="flex h-8 items-center justify-between gap-4">
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="h-6 w-40" />
            </div>
          ) : (
            <Pagination
              {...pagination}
              disabled={loading || pagination.disabled}
              total={pagination.total ?? rows.length}
            />
          )}
        </div>
      )}
    </div>
  )
}
