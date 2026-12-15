import { useSyncExternalStore } from 'react'

// 与 Tailwind 的 md 断点一致，也适用于自定义浏览器默认字号。
const desktop = typeof window === 'undefined' ? undefined : window.matchMedia('(min-width: 48rem)')

function subscribe(onChange: () => void) {
  desktop?.addEventListener('change', onChange)
  return () => desktop?.removeEventListener('change', onChange)
}

export function useIsMobile() {
  return useSyncExternalStore(
    subscribe,
    () => desktop?.matches === false,
    () => false,
  )
}
