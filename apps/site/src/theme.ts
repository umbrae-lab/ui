export const hues = [
  { name: '冰月青蓝', hue: 0 },
  { name: '靛蓝', hue: 270 },
  { name: '紫罗兰', hue: 305 },
  { name: '松绿', hue: 160 },
  { name: '玫瑰', hue: 5 },
]
export const defaults = { hue: 0, radius: 16 }

export type ThemeProps = { theme: typeof defaults; update: (value: typeof defaults) => void }

// 仅覆盖预览所需的变量，未调整的值沿用组件库定义。
export function themeCss({ hue, radius }: typeof defaults) {
  const rules = []
  if (radius !== defaults.radius) rules.push('  --radius: ' + radius + 'px;')
  if (hue) {
    rules.push(
      '  --primary: oklch(0.52 0.15 ' + hue + ');',
      '  --primary-soft-foreground: oklch(0.44 0.12 ' + hue + ');',
      '  --ring: oklch(0.625 0.13 ' + hue + ');',
    )
  }
  if (!rules.length) return ''
  const light = ':root {\n' + rules.join('\n') + '\n}'
  return hue
    ? light +
        `

.dark {
  --primary: oklch(0.75 0.13 ${hue});
  --primary-foreground: oklch(0.2 0.04 ${hue});
  --primary-soft-foreground: oklch(0.84 0.1 ${hue});
  --ring: var(--primary);
}`
    : light
}
