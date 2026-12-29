import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import test from 'node:test'
import { catalog } from '../src/catalog.ts'
import { designPages } from '../src/design.ts'
import { nativeCatalog } from '../src/native-catalog.ts'

function modules(directory) {
  return readdirSync(new URL(directory, import.meta.url))
    .filter((file) => file.endsWith('.tsx'))
    .sort()
}

test('each shared component module has one documentation page and one demo', () => {
  const shared = modules('../../../packages/ui/src/components')
  const components = catalog.map((item) => item.id)
  const design = designPages.flatMap((page) => page.component ?? [])
  assert.deepEqual([...components, ...design].map((id) => id + '.tsx').sort(), shared)
  assert.deepEqual(modules('../src/examples'), shared)
})

test('each native component module has one documentation page and one demo', () => {
  const native = modules('../../../packages/native/src/components')
  const components = nativeCatalog.map((item) => item.id)
  assert.deepEqual(components.map((id) => id + '.tsx').sort(), native)
  assert.deepEqual(modules('../src/native-examples'), native)
})

test('design topics have unique links', () => {
  const urls = designPages.map((page) => page.url)
  assert.equal(new Set(urls).size, urls.length)
})
