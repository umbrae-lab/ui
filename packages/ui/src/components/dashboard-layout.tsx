import type { CSSProperties, ReactNode } from 'react'
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarFooter,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from '@umbrae-lab/ui/components/sidebar'
import { ScrollArea } from '@umbrae-lab/ui/components/scroll-area'
import { cn } from '@umbrae-lab/ui/lib/utils'

export interface DashboardLayoutProps {
  brand: ReactNode
  navigation: ReactNode
  heading?: ReactNode
  actions?: ReactNode
  footer?: ReactNode
  children: ReactNode
  className?: string
  embedded?: boolean
  defaultOpen?: boolean
}

function DashboardSidebar({
  brand,
  navigation,
  footer,
  embedded,
}: Pick<DashboardLayoutProps, 'brand' | 'navigation' | 'footer' | 'embedded'>) {
  const { setOpenMobile } = useSidebar()
  return (
    <Sidebar collapsible="icon" className={embedded ? 'relative h-full' : 'h-dvh'}>
      <SidebarHeader className="h-16 shrink-0 justify-center overflow-hidden px-5 motion-safe:transition-[padding] motion-safe:duration-300 group-data-[collapsible=icon]:px-3">
        {brand}
      </SidebarHeader>
      <SidebarContent>
        <nav
          aria-label="工作区导航"
          onClick={(event) => {
            if (
              event.target instanceof Element &&
              event.target.closest('[data-sidebar=menu-button], [data-sidebar=menu-sub-button]')
            )
              setOpenMobile(false)
          }}
        >
          {navigation}
        </nav>
      </SidebarContent>
      {footer && (
        <SidebarFooter className="umi-sidebar-fade overflow-hidden border-t border-separator whitespace-nowrap group-data-[collapsible=icon]:hidden group-data-[collapsible=icon]:opacity-0">
          {footer}
        </SidebarFooter>
      )}
    </Sidebar>
  )
}

export function DashboardLayout({
  brand,
  navigation,
  heading,
  actions,
  footer,
  children,
  className,
  embedded = false,
  defaultOpen,
}: DashboardLayoutProps) {
  const Body = embedded ? 'div' : 'main'
  return (
    <SidebarProvider
      keyboardShortcut={!embedded}
      defaultOpen={defaultOpen}
      style={embedded ? ({ '--sidebar-width': '8rem' } as CSSProperties) : undefined}
      className={cn('min-h-0 overflow-hidden', embedded ? 'h-64 rounded-lg border' : 'h-dvh', className)}
    >
      <DashboardSidebar brand={brand} navigation={navigation} footer={footer} embedded={embedded} />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex min-h-16 shrink-0 flex-wrap items-center gap-3 border-b border-separator bg-background px-4">
          <SidebarTrigger aria-label="切换工作区导航" />
          <div className="min-w-0 flex-1 truncate text-sm">{heading}</div>
          {actions}
        </header>
        <Body className="min-h-0 flex-1 bg-muted/35">
          <ScrollArea className="h-full" orientation="both" contentClassName={cn('w-full p-4', !embedded && 'sm:p-6 lg:p-8')}>
            {children}
          </ScrollArea>
        </Body>
      </div>
    </SidebarProvider>
  )
}
