const DARK_QUERY = '(prefers-color-scheme: dark)'

/** 跟随系统深浅色：在 <html> 上切换 .dark（@umbrae-lab/ui 的深色变量挂在这个类上）。 */
export const followSystemColorScheme = () => {
  const media = window.matchMedia?.(DARK_QUERY)
  const apply = (dark: boolean) => {
    document.documentElement.classList.toggle('dark', dark)
  }
  apply(media?.matches ?? false)
  media?.addEventListener('change', (event) => apply(event.matches))
}
