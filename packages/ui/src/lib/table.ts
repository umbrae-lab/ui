export function pageRange(total: number, pageSize: number, page: number) {
  const size = Math.max(1, Math.floor(pageSize))
  const pages = Math.max(1, Math.ceil(total / size))
  const current = Math.min(pages, Math.max(1, Math.floor(page)))
  const start = (current - 1) * size
  return { current, pages, start, end: Math.min(start + size, total) }
}

/** 固定七个位置，保留首尾页，页数较多时只计算当前页附近的页码。 */
export function pageItems(current: number, pages: number) {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1)
  if (current <= 4) return [1, 2, 3, 4, 5, 'end', pages] as const
  if (current >= pages - 3) return [1, 'start', pages - 4, pages - 3, pages - 2, pages - 1, pages] as const
  return [1, 'start', current - 1, current, current + 1, 'end', pages] as const
}

export type TableSort = { key: string; direction: 'ascending' | 'descending' }

export function nextSort(sort: TableSort | null, key: string): TableSort | null {
  if (sort?.key !== key) return { key, direction: 'ascending' }
  if (sort.direction === 'ascending') return { key, direction: 'descending' }
  return null
}

export function tableRows<T>(
  rows: readonly T[],
  sort: TableSort | null,
  columns: readonly { key: string; compare?: (a: T, b: T) => number }[],
  pagination?: { page: number; pageSize: number; total?: number },
) {
  const compare = columns.find((column) => column.key === sort?.key)?.compare
  const sorted =
    compare && sort ? [...rows].sort((a, b) => (sort.direction === 'ascending' ? compare(a, b) : compare(b, a))) : rows
  // 提供 total 时，调用方传入的就是当前页。
  if (!pagination || pagination.total !== undefined) return sorted
  const { start, end } = pageRange(rows.length, pagination.pageSize, pagination.page)
  return sorted.slice(start, end)
}
