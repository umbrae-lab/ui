import type { ReactNode } from 'react'
import { cn } from '@umbrae-lab/ui/lib/utils'

interface BrandLogoProps {
  name: string
  mark: ReactNode
  compact?: boolean
  className?: string
}

export function BrandLogo({ name, mark, compact, className }: BrandLogoProps) {
  return (
    <span
      role="img"
      aria-label={name}
      className={cn(
        'inline-flex shrink-0 items-center gap-[0.35em] text-xl leading-none font-bold tracking-tight',
        className,
      )}
    >
      <span aria-hidden="true" className="grid size-[1.2em] place-items-center [&>*]:size-full">
        {mark}
      </span>
      {!compact && (
        <span className="umi-sidebar-fade whitespace-nowrap group-data-[collapsible=icon]:hidden group-data-[collapsible=icon]:opacity-0">
          {name}
        </span>
      )}
    </span>
  )
}
