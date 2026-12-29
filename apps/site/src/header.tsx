import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  ChevronRight,
  CornerDownLeft,
  LayoutDashboard,
  Menu,
  Moon,
  Search,
  Smartphone,
  Sun,
  SwatchBook,
} from 'lucide-react'
import { useEffect, useId, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router'
import { Button } from '@umbrae-lab/ui/components/button'
import { Dialog, DialogClose, DialogContent, DialogTitle } from '@umbrae-lab/ui/components/dialog'
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@umbrae-lab/ui/components/dropdown-menu'
import { Kbd, KbdGroup } from '@umbrae-lab/ui/components/kbd'
import { SearchInput } from '@umbrae-lab/ui/components/search-input'
import { GitHubIcon } from '@umbrae-lab/ui/components/site-footer'
import { UmbraLogo } from '@/brand'
import { catalog, matches } from './catalog'
import { searchDesign } from './design'
import { matchesNative, nativeCatalog } from './native-catalog'
import { repositoryUrl } from './navigation'

const pages = [
  ['/', '首页'],
  ['/guide', '使用指南'],
  ['/design/colors', '设计规范'],
  ['/components', '组件'],
  ['/native/guide', 'Native'],
  ['/theme', '主题'],
]

function SearchBox({ close }: { close: () => void }) {
  const listId = useId()
  const [query, setQuery] = useState('')
  const [cursor, setCursor] = useState(0)
  const navigate = useNavigate()
  const results = [
    { url: '/guide', name: '使用指南', title: '快速开始', Icon: BookOpen },
    { url: '/native/guide', name: 'Native 使用指南', title: 'React Native 快速开始', Icon: Smartphone },
    { url: '/theme', name: '主题', title: '颜色与圆角', Icon: SwatchBook },
    { url: '/admin-preview', name: '后台示例', title: '工作区布局与数据表格', Icon: LayoutDashboard },
  ].filter((page) => (page.name + page.title).toLowerCase().includes(query.trim().toLowerCase()))
  const items = [
    ...results,
    ...searchDesign(query),
    ...catalog.filter((item) => matches(item, query)),
    ...nativeCatalog
      .filter((item) => matchesNative(item, query))
      .map((item) => ({ ...item, title: `${item.title} · Native` })),
  ]
  const optionId = (index: number) => `${listId}-${index}`

  function updateQuery(value: string) {
    setQuery(value)
    setCursor(0)
  }

  return (
    <>
      <DialogTitle className="sr-only">搜索文档</DialogTitle>
      <SearchInput
        autoFocus
        autoComplete="off"
        role="combobox"
        aria-label="搜索文档"
        aria-controls={listId}
        aria-expanded
        aria-autocomplete="list"
        aria-activedescendant={items.length ? optionId(cursor) : undefined}
        placeholder="搜索组件或文档…"
        className="h-13 border-0 pl-10 caret-primary shadow-none focus-visible:ring-0 md:text-base dark:bg-transparent"
        value={query}
        onChange={(event) => updateQuery(event.target.value)}
        onClear={() => updateQuery('')}
        onKeyDown={(event) => {
          if (event.nativeEvent.isComposing || !items.length) return
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault()
            const next =
              (cursor + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length
            setCursor(next)
            document.getElementById(optionId(next))?.scrollIntoView({ block: 'nearest' })
          } else if (event.key === 'Enter') {
            event.preventDefault()
            close()
            navigate(items[cursor].url)
          }
        }}
      />
      <div className="relative min-h-0 overflow-hidden rounded-lg bg-card">
        <div
          key={query}
          id={listId}
          role="listbox"
          aria-label={query.trim() ? '搜索结果' : '推荐文档'}
          className="h-[min(55dvh,22.5rem)] scroll-py-1 overflow-y-auto overscroll-contain p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {items.map(({ url, name, Icon, title }, index) => (
            <Link
              key={url}
              id={optionId(index)}
              role="option"
              aria-selected={index === cursor}
              tabIndex={-1}
              to={url}
              onClick={close}
              onMouseMove={() => setCursor(index)}
              className="flex h-11 items-center gap-3 rounded-md px-3 text-sm aria-selected:bg-primary-soft aria-selected:text-primary-soft-foreground"
            >
              <Icon className="size-4 shrink-0" />
              <span className="shrink-0 font-medium">{name}</span>
              <span className="truncate text-muted-foreground">{title}</span>
              {index === cursor ? (
                <CornerDownLeft className="ml-auto size-4 shrink-0" />
              ) : (
                <ChevronRight className="ml-auto size-4 shrink-0 text-muted-foreground/60" />
              )}
            </Link>
          ))}
        </div>
        {!items.length && (
          <p
            role="status"
            className="absolute inset-0 grid place-items-center text-sm text-muted-foreground"
          >
            未找到匹配的文档
          </p>
        )}
      </div>
      <div className="flex items-center gap-2 px-3 text-xs text-muted-foreground sm:gap-4 [&_[data-slot=kbd]]:border [&_[data-slot=kbd]]:bg-card">
        <span className="flex items-center gap-1.5">
          <KbdGroup>
            <Kbd>
              <ArrowUp aria-label="上" />
            </Kbd>
            <Kbd>
              <ArrowDown aria-label="下" />
            </Kbd>
          </KbdGroup>
          选择
        </span>
        <span className="flex items-center gap-1.5">
          <Kbd>
            Enter <CornerDownLeft />
          </Kbd>
          打开
        </span>
        <DialogClose className="ml-auto flex h-11 items-center gap-1.5 hover:text-foreground">
          <Kbd>Esc</Kbd>
          关闭
        </DialogClose>
      </div>
    </>
  )
}

export function Appearance() {
  const [dark, setDark] = useState(() => {
    const saved = localStorage.getItem('umi-docs-mode')
    return saved ? saved === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches
  })
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    document.documentElement.style.colorScheme = dark ? 'dark' : 'light'
  }, [dark])
  useEffect(() => {
    const media = matchMedia('(prefers-color-scheme: dark)')
    const update = () => {
      if (!localStorage.getItem('umi-docs-mode')) setDark(media.matches)
    }
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={dark ? '切换至浅色' : '切换至深色'}
      onClick={() => {
        localStorage.setItem('umi-docs-mode', dark ? 'light' : 'dark')
        setDark(!dark)
      }}
    >
      {dark ? <Moon className="size-[19px]" /> : <Sun className="size-[19px]" />}
    </Button>
  )
}

export function Brand() {
  return (
    <Link to="/" className="flex shrink-0 items-center">
      <UmbraLogo product="ui" className="h-6 lg:h-7" />
    </Link>
  )
}

export function HeaderActions({ compact = false }: { compact?: boolean }) {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setOpen((value) => !value)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])
  return (
    <>
      {compact ? (
        <Button
          size="icon"
          variant="ghost"
          className="ml-auto"
          aria-label="搜索文档"
          title="搜索文档"
          onClick={() => setOpen(true)}
        >
          <Search className="size-[19px]" />
        </Button>
      ) : (
        <button
          type="button"
          aria-label="搜索文档"
          onClick={() => setOpen(true)}
          title="搜索文档"
          className="ml-auto flex h-9 items-center gap-2 rounded-lg px-2.5 text-sm hover:bg-muted md:mr-3 md:w-48 md:border md:bg-muted/50 md:text-muted-foreground lg:w-56"
        >
          <Search size={17} />
          <span className="hidden md:inline">搜索文档…</span>
          <Kbd className="ml-auto hidden border bg-background px-1.5 md:inline-flex">
            {navigator.platform.includes('Mac') ? '⌘' : 'Ctrl'} K
          </Kbd>
        </button>
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          aria-describedby={undefined}
          showCloseButton={false}
          className="gap-0 rounded-xl border-0 bg-muted px-1 py-0 shadow-xl ring-1 ring-foreground/10"
        >
          <SearchBox close={() => setOpen(false)} />
        </DialogContent>
      </Dialog>
      <Button size="icon" variant="ghost" asChild>
        <a href={repositoryUrl} target="_blank" rel="noreferrer">
          <span className="sr-only">Umi UI · GitHub</span>
          <GitHubIcon />
        </a>
      </Button>
      {!compact && <span className="mx-1 h-4 border-l border-separator" />}
      <Appearance />
    </>
  )
}

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/90 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-1 px-4 max-[22rem]:gap-0 md:px-8">
        <Brand />
        <nav className="ml-5 hidden shrink-0 items-center gap-4 text-sm font-medium text-muted-foreground md:flex lg:ml-10 lg:gap-8">
          {pages.map(([url, name]) => (
            <NavLink key={url} to={url} className="hover:text-foreground aria-[current]:text-primary">
              {name}
            </NavLink>
          ))}
        </nav>
        <HeaderActions />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button className="md:hidden" size="icon" variant="ghost" aria-label="导航菜单">
              <Menu />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {pages.map(([url, name]) => (
              <DropdownMenuItem asChild key={url}>
                <Link to={url}>{name}</Link>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
