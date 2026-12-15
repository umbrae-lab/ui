import assert from 'node:assert/strict'
import test from 'node:test'
import { clampNumber, numericAttribute, stepNumber } from '../src/lib/number-input.ts'

test('quota increments start at the current value even with a one-byte minimum', () => {
  const gib = 1024 ** 3
  assert.equal(stepNumber(gib, gib, 1, Infinity), 2 * gib)
  assert.equal(stepNumber(gib, -gib, 1, Infinity), 1)
})

test('number fields respect limits, empty values and fractional steps', () => {
  assert.equal(stepNumber(undefined, 1, 60, 3600), 60)
  assert.equal(stepNumber(0.1, 0.2, 0, 1), 0.3)
  assert.equal(stepNumber(0.3, -0.1, 0, 1), 0.2)
  assert.equal(stepNumber(9, 2, 0, 10), 10)
  assert.equal(clampNumber(-3, 1, 65535), 1)
  assert.equal(clampNumber(65536, 1, 65535), 65535)
})

test('native number attributes accept numeric strings and a fallback for any step', () => {
  assert.equal(numericAttribute('0.01', 1), 0.01)
  assert.equal(numericAttribute('any', 1), 1)
  assert.equal(numericAttribute(undefined, Infinity), Infinity)
})
