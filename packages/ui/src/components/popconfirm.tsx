import { useId, useState, type ReactElement, type ReactNode } from 'react'
import { Button } from '@umbrae-lab/ui/components/button'
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from '@umbrae-lab/ui/components/popover'
import { useMessage } from '@umbrae-lab/ui/hooks/use-message'

interface PopconfirmProps {
  children: ReactElement
  title: ReactNode
  description?: ReactNode
  confirmLabel?: string
  destructive?: boolean
  onConfirm: () => void | Promise<unknown>
  formatError?: (error: unknown) => ReactNode
}

export function Popconfirm({
  children,
  title,
  description,
  confirmLabel = '确定',
  destructive,
  onConfirm,
  formatError,
}: PopconfirmProps) {
  const id = useId()
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const message = useMessage()
  async function confirm() {
    if (busy) return
    setBusy(true)
    try {
      await onConfirm()
      setOpen(false)
    } catch (err) {
      message.error('操作失败', formatError?.(err) ?? '请稍后重试')
    } finally {
      setBusy(false)
    }
  }
  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        if (!busy) setOpen(next)
      }}
    >
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent aria-labelledby={id} className="grid gap-4">
        <PopoverHeader>
          <PopoverTitle id={id}>{title}</PopoverTitle>
          {description && <PopoverDescription>{description}</PopoverDescription>}
        </PopoverHeader>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => setOpen(false)}>
            取消
          </Button>
          <Button
            type="button"
            variant={destructive ? 'destructive' : 'default'}
            size="sm"
            loading={busy}
            onClick={confirm}
          >
            {confirmLabel}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}
