import type { ReactNode } from 'react'
import { CircleAlert, CircleCheck, Info } from 'lucide-react'
import { Spinner } from '@umbrae-lab/ui/components/skeleton'
import { cn } from '@umbrae-lab/ui/lib/utils'

type StatusKind = 'loading' | 'success' | 'error' | 'info'

const icons = {
  loading: <Spinner aria-hidden="true" className="size-10 text-muted-foreground" />,
  success: <CircleCheck className="size-10 text-success" />,
  error: <CircleAlert className="size-10 text-destructive" />,
  info: <Info className="size-10 text-muted-foreground" />,
} satisfies Record<StatusKind, ReactNode>

interface StatusBlockProps {
  kind: StatusKind
  title: ReactNode
  description?: ReactNode
  /** 按钮或链接。 */
  actions?: ReactNode
  actionsClassName?: string
  className?: string
}

/** 卡片内的状态展示：加载、成功、错误或提示。 */
export function StatusBlock({ kind, title, description, actions, actionsClassName, className }: StatusBlockProps) {
  return (
    <div
      className={cn('flex flex-col items-center gap-3 py-4 text-center', className)}
      role={kind === 'error' ? 'alert' : 'status'}
    >
      {icons[kind]}
      <div className="grid gap-1.5">
        <p className="text-base font-medium">{title}</p>
        {description && <div className="text-sm break-words text-muted-foreground">{description}</div>}
      </div>
      {actions && <div className={cn('mt-2 flex w-full flex-col gap-2', actionsClassName)}>{actions}</div>}
    </div>
  )
}

/** 数据加载中：短时间内不显示，超过一会儿才出现转圈，避免一闪而过。 */
export function LoadingState({ label = '正在加载…', className }: { label?: string; className?: string }) {
  return (
    <div className={cn('umi-delayed-appear flex justify-center py-20', className)} role="status">
      <Spinner aria-hidden="true" className="size-8 text-muted-foreground" />
      <span className="sr-only">{label}</span>
    </div>
  )
}

interface EmptyStateProps {
  icon?: ReactNode
  title: ReactNode
  description?: ReactNode
  action?: ReactNode
  className?: string
}

export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center gap-3 rounded-xl border border-dashed px-6 py-14 text-center',
        className,
      )}
    >
      {icon && <div className="text-muted-foreground [&_svg]:size-10">{icon}</div>}
      <div className="grid gap-1">
        <p className="font-medium">{title}</p>
        {description && <div className="max-w-md text-sm text-muted-foreground">{description}</div>}
      </div>
      {action && <div className="mt-2">{action}</div>}
    </div>
  )
}
