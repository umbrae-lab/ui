import assert from 'node:assert/strict'
import test from 'node:test'
import { computeRelativePosition } from '../src/lib/positioning.ts'

test('positions popover below trigger and centers horizontally by default', () => {
  const result = computeRelativePosition({
    triggerPosition: { pageX: 120, pageY: 100, width: 100, height: 40 },
    contentLayout: { width: 160, height: 80 },
    dimensions: { width: 390, height: 844 },
  })
  assert.equal(result.placement, 'bottom')
  assert.equal(result.top, 148)
  assert.equal(result.left, 90)
})

test('flips from bottom to top when bottom viewport space is insufficient', () => {
  const result = computeRelativePosition({
    triggerPosition: { pageX: 100, pageY: 760, width: 120, height: 40 },
    contentLayout: { width: 180, height: 120 },
    dimensions: { width: 390, height: 844 },
    placement: 'bottom',
    offset: 8,
    insets: { top: 44, bottom: 34, left: 12, right: 12 },
  })
  assert.equal(result.placement, 'top')
  assert.equal(result.top, 632)
})

test('clamps horizontal alignment within safe area insets and mirrors RTL', () => {
  const clamped = computeRelativePosition({
    triggerPosition: { pageX: 320, pageY: 200, width: 60, height: 36 },
    contentLayout: { width: 200, height: 80 },
    dimensions: { width: 390, height: 844 },
    align: 'start',
    insets: { left: 16, right: 16 },
  })
  assert.equal(clamped.left, 174)

  const rtl = computeRelativePosition({
    triggerPosition: { pageX: 150, pageY: 200, width: 100, height: 36 },
    contentLayout: { width: 160, height: 80 },
    dimensions: { width: 390, height: 844 },
    align: 'start',
    isRTL: true,
  })
  assert.equal(rtl.left, 90)
})
