import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { Globe, Smartphone } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router'
import { Brand, HeaderActions } from '@/header'
import { PageOutline, type Section } from '@/page-outline'
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from '@umbrae-lab/ui/components/sidebar'
import { catalog, categories } from '@/catalog'
import { designPages, nativeDesignPages } from '@/design'
import { nativeCatalog, nativeCategories } from '@/native-catalog'
import { nativePages, pages } from '@/navigation'

type DirectoryItem =
  | (typeof pages)[number]
  | (typeof nativePages)[number]
  | (typeof designPages)[number]
  | (typeof nativeDesignPages)[number]
  | (typeof catalog)[number]
  | (typeof nativeCatalog)[number]

function PlatformSwitcher({ isNative }: { isNative: boolean }) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { setOpenMobile } = useSidebar()

  const switchPlatform = (target: 'web' | 'native') => {
    setOpenMobile(false)
    if (target === 'native' && !isNative) {
      if (pathname === '/theme' || pathname.startsWith('/design/')) {
        navigate('/native' + pathname)
      } else if (pathname === '/components') {
        navigate('/native/components')
      } else if (pathname.startsWith('/components/')) {
        const id = pathname.slice('/components/'.length)
        const match = nativeCatalog.find((item) => item.id === id)
        navigate(match ? match.url : '/native/components')
      } else {
        navigate('/native/guide')
      }
    } else if (target === 'web' && isNative) {
      const stripped = pathname.slice('/native'.length) || '/guide'
      if (stripped === '/theme' || stripped.startsWith('/design/') || stripped === '/components') {
        navigate(stripped)
      } else if (stripped.startsWith('/components/')) {
        const id = stripped.slice('/components/'.length)
        const match = catalog.find((item) => item.id === id)
        navigate(match ? match.url : '/components')
      } else {
        navigate('/guide')
      }
    }
  }

  return (
    <div className="px-3 pt-2 pb-1">
      <div
        role="tablist"
        aria-label="选择平台"
        className="grid grid-cols-2 gap-1 rounded-xl border border-border/60 bg-muted/70 p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={!isNative}
          onClick={() => switchPlatform('web')}
          className={
            'flex h-8 items-center justify-center gap-1.5 rounded-lg text-xs font-medium transition-all ' +
            (!isNative
              ? 'bg-background text-foreground shadow-xs'
              : 'text-muted-foreground hover:text-foreground')
          }
        >
          <Globe className="size-3.5" />
          Web
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={isNative}
          onClick={() => switchPlatform('native')}
          className={
            'flex h-8 items-center justify-center gap-1.5 rounded-lg text-xs font-medium transition-all ' +
            (isNative
              ? 'bg-background text-foreground shadow-xs'
              : 'text-muted-foreground hover:text-foreground')
          }
        >
          <Smartphone className="size-3.5" />
          Native
        </button>
      </div>
    </div>
  )
}

function DocumentLinks({ items }: { items: readonly DirectoryItem[] }) {
  const { pathname } = useLocation()
  const { setOpenMobile } = useSidebar()
  return (
    <SidebarMenu>
      {items.map((item) => (
        <SidebarMenuItem key={item.url}>
          <SidebarMenuButton
            asChild
            isActive={pathname === item.url}
            className="gap-2.5 text-foreground/80"
          >
            <Link
              to={item.url}
              aria-current={pathname === item.url ? 'page' : undefined}
              onClick={() => setOpenMobile(false)}
            >
              {'group' in item ? (
                <span>
                  {item.name} <span className="font-normal text-muted-foreground">{item.title}</span>
                </span>
              ) : (
                <>
                  <item.Icon />
                  <span>{item.name}</span>
                </>
              )}
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  )
}

function DocumentDirectory() {
  const { pathname } = useLocation()
  const { open } = useSidebar()
  const isNative = pathname.startsWith('/native')
  const content = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const list = content.current
    if (!list) return
    const active = list.querySelector('[aria-current="page"]')
    if (!active) {
      list.scrollTop = 0
      return
    }
    const bounds = list.getBoundingClientRect()
    const item = active.getBoundingClientRect()
    if (item.top < bounds.top || item.bottom > bounds.bottom) {
      list.scrollTop += item.top - bounds.top - bounds.height / 2
    }
  }, [pathname, open])

  const activeCategories = isNative ? nativeCategories : categories
  const activeCatalog = isNative ? nativeCatalog : catalog

  return (
    <SidebarContent ref={content} className="doc-directory gap-2 overscroll-y-none pb-6">
      <PlatformSwitcher isNative={isNative} />
      <SidebarGroup>
        <SidebarGroupLabel>开始使用</SidebarGroupLabel>
        <DocumentLinks items={isNative ? nativePages : pages} />
      </SidebarGroup>
      <SidebarGroup>
        <SidebarGroupLabel>设计规范</SidebarGroupLabel>
        <DocumentLinks items={isNative ? nativeDesignPages : designPages} />
      </SidebarGroup>
      {activeCategories.map((group) => (
        <SidebarGroup key={group}>
          <SidebarGroupLabel>{group}</SidebarGroupLabel>
          <DocumentLinks items={activeCatalog.filter((item) => item.group === group)} />
        </SidebarGroup>
      ))}
    </SidebarContent>
  )
}

function DocumentHeader() {
  const { open } = useSidebar()
  return (
    <header className="fixed inset-x-0 top-0 z-20 flex h-(--doc-header-height) items-center gap-1 bg-background/95 px-3 backdrop-blur sm:gap-2 sm:px-4 md:pr-8 md:pl-0">
      <div
        className={`flex h-full shrink-0 items-center gap-2 bg-background sm:gap-3 md:w-(--sidebar-width) md:border-r md:pl-3 motion-safe:transition-colors ${open ? 'border-border/60' : 'border-transparent'}`}
      >
        <SidebarTrigger
          className="text-muted-foreground md:size-8"
          aria-label="切换文档目录"
          title={navigator.platform.includes('Mac') ? '切换文档目录 ⌘ B' : '切换文档目录 Ctrl + B'}
        />
        <Brand />
      </div>
      <HeaderActions compact />
    </header>
  )
}

export function DocNavigation({ children, sections }: { children: ReactNode; sections?: Section[] }) {
  return (
    <SidebarProvider className="flex-col pt-(--doc-header-height) [--doc-header-height:4rem] md:[--doc-header-height:4.5rem]">
      <DocumentHeader />
      <div className="flex min-w-0 flex-1">
        <Sidebar collapsible="offcanvas" className="top-(--doc-header-height) h-auto border-border/60">
          <nav aria-label="文档目录" className="flex min-h-0 flex-1 flex-col">
            <SidebarHeader className="h-16 shrink-0 justify-center px-5 md:hidden">
              <Brand />
            </SidebarHeader>
            <DocumentDirectory />
          </nav>
        </Sidebar>
        <SidebarInset className="min-w-0">
          <div className="px-5 pt-5 pb-16 sm:px-8 lg:px-12">
            <div
              className={
                sections
                  ? 'mx-auto grid max-w-[52rem] grid-cols-[minmax(0,1fr)] xl:max-w-[68rem] xl:grid-cols-[minmax(0,1fr)_12rem] xl:gap-16'
                  : 'mx-auto max-w-6xl'
              }
            >
              {children}
              {sections && <PageOutline sections={sections} />}
            </div>
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  )
}
