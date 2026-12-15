export function numericAttribute(value: number | string | undefined, fallback: number) {
  if (value == null || value === '') return fallback
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

export function clampNumber(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

function decimalPlaces(value: number) {
  const [mantissa, exponent = '0'] = String(value).split('e')
  return Math.max(0, (mantissa.split('.')[1]?.length ?? 0) - Number(exponent))
}

// 从当前值增减，避免把按 GiB 设置的配额吸附到以 1 字节为起点的倍数。
export function stepNumber(value: number | undefined, delta: number, min: number, max: number) {
  const base = value ?? 0
  const precision = Math.max(decimalPlaces(base), decimalPlaces(delta))
  const next = base + delta
  const rounded = precision > 0 && precision <= 100 ? Number(next.toFixed(precision)) : next
  return clampNumber(rounded, min, max)
}
