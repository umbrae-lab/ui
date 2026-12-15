import { useLayoutEffect } from 'react'

/** 标签页优先显示当前页面名称，站点首页仅显示站点名称。 */
export function usePageTitle(site: string, page?: string) {
  const name = page?.trim()
  const title = name && name !== site ? `${name} · ${site}` : site

  useLayoutEffect(() => {
    document.title = title
  }, [title])
}
