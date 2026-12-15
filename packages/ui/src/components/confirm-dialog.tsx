import { useState, type ReactNode } from 'react'
import { Button } from '@umbrae-lab/ui/components/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@umbrae-lab/ui/components/dialog'
import { useMessage } from '@umbrae-lab/ui/hooks/use-message'

interface ConfirmDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: ReactNode
  description?: ReactNode
  confirmLabel?: string
  destructive?: boolean
  formatError?: (error: unknown) => ReactNode
  /** 返回 Promise 时等待完成再关闭；失败时保留对话框并显示 Toast。 */
  onConfirm: () => Promise<unknown> | void
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = '确定',
  destructive = false,
  formatError,
  onConfirm,
}: ConfirmDialogProps) {
  const [pending, setPending] = useState(false)
  const message = useMessage()

  const handleOpenChange = (next: boolean) => {
    if (pending) return
    onOpenChange(next)
  }

  const confirm = async () => {
    setPending(true)
    try {
      await onConfirm()
      onOpenChange(false)
    } catch (err) {
      message.error('操作失败', formatError?.(err) ?? '请稍后重试')
    } finally {
      setPending(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent showCloseButton={!pending}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => handleOpenChange(false)} disabled={pending}>
            取消
          </Button>
          <Button variant={destructive ? 'destructive' : 'default'} onClick={() => void confirm()} loading={pending}>
            {confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
