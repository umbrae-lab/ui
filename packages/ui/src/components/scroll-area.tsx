import type { ComponentProps } from 'react'
import { ScrollArea as Primitive } from 'radix-ui'
import { cn } from '@umbrae-lab/ui/lib/utils'

type ScrollAreaProps = Omit<ComponentProps<typeof Primitive.Root>, 'asChild'> & {
  orientation?: 'vertical' | 'horizontal' | 'both'
  viewportProps?: Omit<ComponentProps<'div'>, 'children'>
  contentClassName?: string
}

function ScrollBar({ orientation }: { orientation: 'vertical' | 'horizontal' }) {
  return (
    <Primitive.Scrollbar
      data-slot="scroll-area-scrollbar"
      orientation={orientation}
      className={cn(
        'z-10 flex touch-none p-[3px] select-none motion-safe:data-[state=visible]:animate-in motion-safe:data-[state=visible]:fade-in',
        orientation === 'vertical' ? 'w-3' : 'h-3 flex-col',
      )}
    >
      <Primitive.Thumb
        data-slot="scroll-area-thumb"
        className="relative flex-1 rounded-full bg-(--scrollbar-thumb) forced-colors:bg-[CanvasText]"
      />
    </Primitive.Scrollbar>
  )
}

export function ScrollArea({
  className,
  orientation = 'vertical',
  viewportProps,
  contentClassName,
  children,
  ...props
}: ScrollAreaProps) {
  return (
    <Primitive.Root
      data-slot="scroll-area"
      className={cn('grid min-h-0 min-w-0 grid-cols-1 grid-rows-1 overflow-hidden', className)}
      {...props}
    >
      <Primitive.Viewport
        data-slot="scroll-area-viewport"
        disableImplicitContentElement
        {...viewportProps}
        className={cn(
          'min-h-0 min-w-0 rounded-[inherit] outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring',
          viewportProps?.className,
        )}
      >
        {/* 取消 Radix 的表格布局，纵向滚动时让表单和长文本按视口宽度排版。 */}
        <Primitive.Content
          data-slot="scroll-area-content"
          style={{ display: undefined }}
          className={cn('flow-root', orientation !== 'vertical' && 'w-max', contentClassName)}
        >
          {children}
        </Primitive.Content>
      </Primitive.Viewport>
      {orientation !== 'horizontal' && <ScrollBar orientation="vertical" />}
      {orientation !== 'vertical' && <ScrollBar orientation="horizontal" />}
      {orientation === 'both' && <Primitive.Corner />}
    </Primitive.Root>
  )
}
