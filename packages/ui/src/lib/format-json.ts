// 验证后按原文分词，保留大整数、数字精度和转义字符。
export function formatJson(source: string): string | null {
  try {
    JSON.parse(source)
  } catch {
    return null
  }

  const tokens = source.match(/"(?:\\.|[^"\\])*"|[{}[\],:]|[^\s{}[\],:"]+/g) ?? []
  // 超长或深层快照保留原文，避免大量 DOM 节点和缩进占用内存。
  if (tokens.length > 10000) return null
  let text = ''
  let depth = 0
  const newline = () => '\n' + '  '.repeat(depth)
  for (const [index, token] of tokens.entries()) {
    const next = tokens[index + 1]
    let value = token
    if (token === '{' || token === '[') {
      if (next !== '}' && next !== ']') {
        if (depth >= 100) return null
        depth++
        value += newline()
      }
    } else if (token === '}' || token === ']') {
      if (tokens[index - 1] !== '{' && tokens[index - 1] !== '[') {
        depth--
        value = newline() + token
      }
    } else if (token === ',') {
      value += newline()
    } else if (token === ':') {
      value += ' '
    }
    text += value
  }
  return text
}
