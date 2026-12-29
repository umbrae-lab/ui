import assert from 'node:assert/strict'
import test from 'node:test'
import { brandScale, darkThemeColors, getThemeColors, lightThemeColors } from '../src/theme/tokens.ts'

test('theme colors resolve Glacier Cerulean primary tones for light and dark schemes', () => {
  assert.equal(getThemeColors('light'), lightThemeColors)
  assert.equal(getThemeColors('dark'), darkThemeColors)
  assert.equal(lightThemeColors.primary, brandScale[600])
  assert.equal(darkThemeColors.primary, brandScale[400])
  assert.equal(darkThemeColors.primaryForeground, brandScale[950])
})
