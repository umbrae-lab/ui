// Adapted from shadcn/ui Radix Nova · hooks/use-highlighted-code.ts (MIT)
import * as React from 'react'

import type { loadHighlighter } from '@umbrae-lab/ui/lib/highlighter'

export function useHighlightedCode(value: string, language: string) {
  const code = value.endsWith('\n') ? value.slice(0, -1) : value
  const [loaded, setLoaded] = React.useState<{
    language: string
    highlighter: Awaited<ReturnType<typeof loadHighlighter>>
  } | null>(null)
  const highlighter = loaded?.language === language ? loaded.highlighter : null

  React.useEffect(() => {
    let cancelled = false

    if (!language || language === 'text') return
    import('@umbrae-lab/ui/lib/highlighter')
      .then(({ loadHighlighter }) => loadHighlighter(language))
      .then((next) => {
        if (!cancelled) {
          setLoaded({ language, highlighter: next })
        }
      })
      .catch(() => {})

    return () => {
      cancelled = true
    }
  }, [language])

  return React.useMemo(() => {
    if (highlighter) {
      try {
        return highlighter(code)
      } catch {
        // 保留可读、可复制的原文。
      }
    }
    return code.split('\n')
  }, [code, highlighter])
}
