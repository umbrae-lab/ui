import { cn } from '@umbrae-lab/ui/lib/utils'

const products = { ui: 'UI', admin: 'Admin' } as const

interface UmbraLogoProps {
  product?: keyof typeof products
  className?: string
}

export function UmbraLogo({ product, className }: UmbraLogoProps) {
  return (
    <span
      role="img"
      aria-label={product ? `Umbra ${products[product]}` : 'Umbra'}
      className={cn('inline-flex h-6 w-auto shrink-0 items-center scheme-light dark:scheme-dark', className)}
    >
      <img src="/umbra-light.svg" alt="" draggable={false} className="h-[82%] w-auto dark:hidden" />
      <img src="/umbra-dark.svg" alt="" draggable={false} className="hidden h-[82%] w-auto dark:block" />
      {/* 字标的基线位于画布高度的 80%，下移 10% 让文字与图标居中。 */}
      <span className="umi-sidebar-fade relative top-[10%] flex h-full shrink-0 group-data-[collapsible=icon]:hidden group-data-[collapsible=icon]:opacity-0">
        <img src="/wordmarks/umbra.svg" alt="" draggable={false} className="h-full w-auto" />
        {product && <img src={`/wordmarks/${product}.svg`} alt="" draggable={false} className="h-full w-auto" />}
      </span>
    </span>
  )
}
