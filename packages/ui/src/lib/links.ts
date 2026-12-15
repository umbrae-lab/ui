/** 允许以单个斜杠开头的站内地址和完整的 HTTP、HTTPS 地址。 */
export function isWebLink(value: string) {
  if (/[\s\\]/.test(value)) return false
  if (value.startsWith('/')) return !value.startsWith('//')
  return /^https?:\/\/[^/]/i.test(value) && URL.canParse(value)
}
