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
import { Tabs, TabsList, TabsTrigger } from '@umbrae-lab/ui/components/tabs'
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

  const switchPlatform = (target: string) => {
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
    <div className="shrink-0 px-3 pt-0 pb-1.5">
      <Tabs value={isNative ? 'native' : 'web'} onValueChange={switchPlatform}>
        <TabsList
          aria-label="选择平台"
          className="grid w-full grid-cols-2 rounded-lg p-0.5"
        >
          <TabsTrigger
            value="web"
            className="h-7 min-h-0 gap-1.5 rounded-md px-2 py-0 text-xs [&_svg:not([class*='size-'])]:size-3.5"
          >
            <Globe />
            Web
          </TabsTrigger>
          <TabsTrigger
            value="native"
            className="h-7 min-h-0 gap-1.5 rounded-md px-2 py-0 text-xs [&_svg:not([class*='size-'])]:size-3.5"
          >
            <Smartphone />
            Native
          </TabsTrigger>
        </TabsList>
      </Tabs>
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

function DocumentDirectory({ isNative }: { isNative: boolean }) {
  const { pathname } = useLocation()
  const { open } = useSidebar()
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
    <SidebarContent ref={content} className="doc-directory gap-2 overscroll-y-none pt-0 pb-6">
      <SidebarGroup className="pt-0.5">
        <SidebarGroupLabel className="h-7">开始使用</SidebarGroupLabel>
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
  const { pathname } = useLocation()
  const isNative = pathname.startsWith('/native')

  return (
    <SidebarProvider className="flex-col pt-(--doc-header-height) [--doc-header-height:3.5rem] md:[--doc-header-height:3.75rem]">
      <DocumentHeader />
      <div className="flex min-w-0 flex-1">
        <Sidebar collapsible="offcanvas" className="top-(--doc-header-height) h-auto border-border/60">
          <nav aria-label="文档目录" className="flex min-h-0 flex-1 flex-col">
            <SidebarHeader className="h-14 shrink-0 justify-center px-4 pb-1 md:hidden">
              <Brand />
            </SidebarHeader>
            <PlatformSwitcher isNative={isNative} />
            <DocumentDirectory isNative={isNative} />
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
