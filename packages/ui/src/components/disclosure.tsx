import type { ComponentProps, ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'
import { Collapsible } from 'radix-ui'
import { cn } from '@umbrae-lab/ui/lib/utils'

type DisclosureProps = Omit<ComponentProps<typeof Collapsible.Root>, 'asChild'> & {
  summary: ReactNode
}

/** 单个可展开区块，收起时内容中的链接和按钮退出键盘导航。 */
export function Disclosure({ summary, children, className, ...props }: DisclosureProps) {
  return (
    <Collapsible.Root
      className={cn(
        'min-w-0 rounded-xl border bg-card motion-safe:transition-colors data-[state=closed]:hover:border-primary-border/50 data-[state=open]:border-primary-border/70 data-[state=open]:bg-primary-soft/15',
        className,
      )}
      {...props}
    >
      <Collapsible.Trigger className="group/disclosure flex w-full cursor-pointer items-center gap-3 rounded-xl px-5 py-4 text-start outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50">
        <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1 wrap-anywhere">{summary}</span>
        <ChevronDown
          aria-hidden="true"
          className="size-4 shrink-0 text-muted-foreground group-aria-expanded/disclosure:-rotate-180 group-aria-expanded/disclosure:text-primary-soft-foreground motion-safe:transition-[rotate,color] motion-safe:duration-250"
        />
      </Collapsible.Trigger>
      <div className="umi-disclosure-panel">
        <Collapsible.Content>
          <div className="px-5 pb-4">{children}</div>
        </Collapsible.Content>
      </div>
    </Collapsible.Root>
  )
}
