import * as React from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Direction, Slot, Tabs as TabsPrimitive } from 'radix-ui'

import { cn } from '@umbrae-lab/ui/lib/utils'

type TabsAppearance = {
  variant: 'primary' | 'secondary'
  align: 'start' | 'center' | 'end'
}

const TabsContext = React.createContext<TabsAppearance & { vertical: boolean; rtl: boolean }>({
  variant: 'primary',
  align: 'center',
  vertical: false,
  rtl: false,
})

function Tabs({
  className,
  variant = 'primary',
  align = 'center',
  orientation = 'horizontal',
  dir,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Root> & Partial<TabsAppearance>) {
  const vertical = orientation === 'vertical'
  const rtl = Direction.useDirection(dir) === 'rtl'
  return (
    <TabsContext.Provider value={{ variant, align, vertical, rtl }}>
      <TabsPrimitive.Root
        data-slot="tabs"
        data-variant={variant}
        orientation={orientation}
        dir={dir}
        className={cn('flex min-h-0 min-w-0', vertical ? 'flex-row gap-4' : 'flex-col gap-2', className)}
        {...props}
      />
    </TabsContext.Provider>
  )
}

function useTabIndicator(vertical: boolean, direction: number) {
  const listRef = React.useRef<HTMLElement>(null)
  const [edges, setEdges] = React.useState({ start: false, end: false })

  const indicator = React.useCallback((marker: HTMLSpanElement | null) => {
    const list = marker?.parentElement
    if (!marker || !list) return
    listRef.current = list
    let selected: HTMLElement | null = null

    const updateEdges = () => {
      const position = vertical ? list.scrollTop : direction * list.scrollLeft
      const range = vertical ? list.scrollHeight - list.clientHeight : list.scrollWidth - list.clientWidth
      const start = position > 1
      const end = range - position > 1
      setEdges((prev) => (prev.start === start && prev.end === end ? prev : { start, end }))
    }

    // 只滚动标签栏，给两端的箭头留出空间。
    const reveal = (tab: HTMLElement) => {
      const size = vertical ? list.clientHeight : list.clientWidth
      if (!size || size >= (vertical ? list.scrollHeight : list.scrollWidth)) return
      const length = vertical ? tab.offsetHeight : tab.offsetWidth
      const offset = vertical ? tab.offsetTop - list.scrollTop : tab.offsetLeft - list.scrollLeft
      const margin = Math.min(36, Math.max(0, (size - length) / 2))
      const end = offset + length - size
      const delta = offset < margin ? offset - margin : Math.max(0, end + margin)
      if (delta) list.scrollBy(vertical ? { top: delta } : { left: delta })
    }

    const update = () => {
      const tab = list.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')
      marker.hidden = !tab
      if (tab) {
        // 只有切换选项时才播放动画，首次显示和尺寸变化时同步定位。
        if (selected !== tab) marker.toggleAttribute('data-slide', selected !== null)
        marker.style.transform = `translate(${tab.offsetLeft}px, ${tab.offsetTop}px)`
        marker.style.width = `${tab.offsetWidth}px`
        marker.style.height = `${tab.offsetHeight}px`
        reveal(tab)
      }
      selected = tab
      updateEdges()
    }

    const resize = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => {
      marker.removeAttribute('data-slide')
      update()
    })
    const observeTabs = () => {
      resize?.disconnect()
      resize?.observe(list)
      list.querySelectorAll('[role="tab"]').forEach((tab) => {
        resize?.observe(tab)
      })
    }

    // Radix 在受控和非受控模式下都会更新 aria-selected。
    const mutations = new MutationObserver((records) => {
      if (records.some((record) => record.type === 'childList')) observeTabs()
      update()
    })
    mutations.observe(list, { subtree: true, childList: true, attributeFilter: ['aria-selected'] })
    observeTabs()
    update()
    list.addEventListener('scroll', updateEdges)
    return () => {
      listRef.current = null
      list.removeEventListener('scroll', updateEdges)
      mutations.disconnect()
      resize?.disconnect()
    }
  }, [vertical, direction])

  function scroll(start: boolean) {
    const list = listRef.current
    if (!list) return
    const step = (start ? -1 : 1) * 0.75
    list.scrollBy(vertical ? { top: list.clientHeight * step } : { left: list.clientWidth * step * direction })
  }

  return { indicator, edges, scroll }
}

function TabsList({
  className,
  indicatorClassName,
  children,
  asChild,
  style,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.List> & { indicatorClassName?: string }) {
  const { vertical, rtl, variant } = React.useContext(TabsContext)
  const { indicator, edges, scroll } = useTabIndicator(vertical, !vertical && rtl ? -1 : 1)
  const primary = variant === 'primary'

  function scrollButton(start: boolean) {
    const Icon = start ? ChevronLeft : ChevronRight
    const placement = vertical ? (start ? 'top-1' : 'bottom-1') : (start ? 'start-1' : 'end-1')
    return (
      <button
        type="button"
        tabIndex={-1}
        aria-label={start ? '向前滚动标签' : '向后滚动标签'}
        className={cn(
          'absolute z-10 grid size-7 cursor-pointer place-items-center rounded-full border bg-background text-muted-foreground shadow-xs hover:text-foreground',
          vertical ? 'left-1/2 -translate-x-1/2 rotate-90' : 'top-1/2 -translate-y-1/2 rtl:rotate-180',
          placement,
        )}
        onClick={() => scroll(start)}
      >
        <Icon className="size-4" />
      </button>
    )
  }

  const axis = vertical ? 'bottom' : rtl ? 'left' : 'right'
  const start = edges.start ? 'transparent 16px, black 40px' : 'black'
  const end = edges.end ? 'black calc(100% - 40px), transparent calc(100% - 16px)' : 'black'
  const maskImage = edges.start || edges.end ? `linear-gradient(to ${axis}, ${start}, ${end})` : undefined

  return (
    <div
      data-slot="tabs-list-container"
      className="relative grid size-fit min-h-0 max-h-full min-w-0 max-w-full grid-cols-1 grid-rows-1 has-[>.w-full]:w-full"
    >
      <TabsPrimitive.List
        data-slot="tabs-list"
        asChild={asChild}
        className={cn(
          'relative isolate flex min-h-0 min-w-0 items-stretch text-muted-foreground [scrollbar-width:none] motion-safe:scroll-smooth [&::-webkit-scrollbar]:hidden',
          vertical
            ? 'flex-col overflow-x-hidden overflow-y-auto scroll-py-9'
            : 'overflow-x-auto overflow-y-hidden scroll-px-9',
          primary && 'gap-0.5 rounded-lg bg-foreground/5 p-1',
          !primary && (vertical ? 'border-e' : 'border-b'),
          className,
        )}
        style={{ maskImage, ...style }}
        {...props}
      >
        {asChild ? <Slot.Slottable>{children}</Slot.Slottable> : children}
        <span
          ref={indicator}
          aria-hidden="true"
          data-slot="tabs-indicator"
          className={cn(
            'pointer-events-none absolute top-0 left-0 -z-10',
            'motion-safe:data-slide:transition-[transform,width,height] motion-safe:data-slide:duration-200 motion-safe:data-slide:ease-out',
            primary
              ? 'rounded-md bg-background shadow-sm dark:bg-input'
              : cn('border-primary', vertical ? 'border-e-2' : 'border-b-2'),
            indicatorClassName,
          )}
        />
      </TabsPrimitive.List>
      {edges.start && scrollButton(true)}
      {edges.end && scrollButton(false)}
    </div>
  )
}

function TabsTrigger({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  const { align, variant } = React.useContext(TabsContext)
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      className={cn(
        "inline-flex min-h-8 flex-auto cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium whitespace-nowrap outline-none hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 motion-safe:transition-colors [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        align === 'center' ? 'justify-center' : align === 'start' ? 'justify-start' : 'justify-end',
        variant === 'primary' ? 'data-[state=active]:text-foreground' : 'min-h-10 data-[state=active]:text-primary',
        className,
      )}
      {...props}
    />
  )
}

function TabsContent({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content data-slot="tabs-content" className={cn('min-w-0 flex-1 outline-none', className)} {...props} />
  )
}

export { Tabs, TabsList, TabsTrigger, TabsContent }
