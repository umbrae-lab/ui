import { useId, useLayoutEffect, useRef, useState, type ComponentProps } from 'react'
import { ChevronDown } from 'lucide-react'
import { Button } from '@umbrae-lab/ui/components/button'
import { ScrollArea } from '@umbrae-lab/ui/components/scroll-area'
import { cn } from '@umbrae-lab/ui/lib/utils'

type ScrollShadowProps = ComponentProps<'div'> & {
  maxHeight?: number
  expandable?: boolean
  expandLabel?: string
  collapseLabel?: string
}

export function ScrollShadow({
  children,
  className,
  maxHeight = 192,
  expandable = false,
  expandLabel = '查看更多',
  collapseLabel = '收起',
  ...props
}: ScrollShadowProps) {
  const id = useId()
  const viewport = useRef<HTMLDivElement>(null)
  const content = useRef<HTMLDivElement>(null)
  const [expanded, setExpanded] = useState(false)
  const [overflow, setOverflow] = useState(false)
  const showButton = expandable && overflow
  const open = showButton && expanded

  useLayoutEffect(() => {
    const area = viewport.current!
    const body = content.current!

    function updateEdges() {
      const { scrollTop, scrollHeight, clientHeight } = area
      area.toggleAttribute('data-top', scrollTop > 1)
      area.toggleAttribute('data-bottom', scrollHeight - clientHeight - scrollTop > 1)
    }

    function measure() {
      if (!area.getClientRects().length) return
      // 单独测量正文，排除按钮预留的空间。
      const overflows = body.offsetHeight > maxHeight
      setOverflow(overflows)
      if (!overflows) setExpanded(false)
      updateEdges()
    }

    measure()
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure)
    observer?.observe(body)
    observer?.observe(area)
    area.addEventListener('scroll', updateEdges)
    return () => {
      observer?.disconnect()
      area.removeEventListener('scroll', updateEdges)
    }
  }, [maxHeight, showButton, open])

  return (
    <div data-slot="scroll-shadow" className={cn('relative min-h-0 min-w-0', className)} {...props}>
      <ScrollArea
        style={{ maxHeight: open ? undefined : maxHeight }}
        viewportProps={{
          id,
          ref: viewport,
          tabIndex: overflow && !open ? 0 : undefined,
          className: cn(
            'data-top:mask-t-from-[calc(100%-2.5rem)]',
            showButton
              ? 'data-bottom:mask-b-from-[calc(100%-7rem)] data-bottom:mask-b-to-[calc(100%-2rem)]'
              : 'data-bottom:mask-b-from-[calc(100%-2.5rem)]',
          ),
        }}
      >
        <div ref={content} className="flow-root">
          {children}
        </div>
        {showButton && <div aria-hidden="true" className="h-11" />}
      </ScrollArea>
      {showButton && (
        <Button
          type="button"
          size="sm"
          variant="secondary"
          aria-controls={id}
          aria-expanded={open}
          className="absolute bottom-2.5 left-1/2 h-7 -translate-x-1/2 gap-1 rounded-full bg-foreground/8 text-xs text-muted-foreground hover:bg-foreground/12 hover:text-foreground"
          onClick={(event) => {
            const button = event.currentTarget
            setExpanded(!open)
            if (open) requestAnimationFrame(() => button.scrollIntoView({ block: 'nearest' }))
          }}
        >
          {open ? collapseLabel : expandLabel}
          <ChevronDown
            aria-hidden="true"
            className={cn('size-3.5 motion-safe:transition-transform', open && 'rotate-180')}
          />
        </Button>
      )}
    </div>
  )
}
