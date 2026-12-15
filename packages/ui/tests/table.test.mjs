import assert from 'node:assert/strict'
import test from 'node:test'
import { nextSort, pageItems, pageRange, tableRows } from '../src/lib/table.ts'

test('empty and shortened result sets keep pagination in bounds', () => {
  assert.deepEqual(pageRange(0, 10, 3), { start: 0, end: 0, current: 1, pages: 1 })
  assert.deepEqual(pageRange(21, 10, 7), { start: 20, end: 21, current: 3, pages: 3 })
  assert.equal(pageRange(20, 10, 0).current, 1)
})

test('sorting precedes local pagination and preserves the source array', () => {
  const rows = Object.freeze([9, 7, 1, 4])
  const columns = [{ key: 'value', compare: (a, b) => a - b }]
  const page = { page: 1, pageSize: 2 }
  const asc = nextSort(null, 'value')
  const desc = nextSort(asc, 'value')
  assert.deepEqual(tableRows(rows, asc, columns, page), [1, 4])
  assert.deepEqual(tableRows(rows, desc, columns, page), [9, 7])
  assert.deepEqual(nextSort(desc, 'new'), { key: 'new', direction: 'ascending' })
  assert.equal(nextSort(desc, 'value'), null)
  assert.deepEqual(tableRows(rows, null, columns), [9, 7, 1, 4])
})

test('server pagination keeps the entire current page', () => {
  const rows = ['a', 'b']
  assert.deepEqual(tableRows(rows, null, [], { page: 4, pageSize: 10, total: 32 }), rows)
})

test('pagination shows all pages through seven and keeps both ends in larger sets', () => {
  assert.deepEqual(pageItems(1, 1), [1])
  assert.deepEqual(pageItems(4, 7), [1, 2, 3, 4, 5, 6, 7])
  assert.deepEqual(pageItems(1, 13), [1, 2, 3, 4, 5, 'end', 13])
  assert.deepEqual(pageItems(7, 13), [1, 'start', 6, 7, 8, 'end', 13])
  assert.deepEqual(pageItems(13, 13), [1, 'start', 9, 10, 11, 12, 13])
  assert.deepEqual(pageItems(8, 1_000_000), [1, 'start', 7, 8, 9, 'end', 1_000_000])
})

test('pagination preserves adjacent pages when an ellipsis appears or disappears', () => {
  for (let pages = 8; pages <= 30; pages++) {
    for (let current = 1; current <= pages; current++) {
      const items = pageItems(current, pages)
      assert.equal(items.length, 7)
      assert.equal(items[0], 1)
      assert.equal(items.at(-1), pages)
      assert.equal(new Set(items).size, items.length)
      for (const page of [current - 1, current, current + 1]) {
        if (page >= 1 && page <= pages) assert.ok(items.includes(page))
      }
    }
  }
})
