import { useState } from 'react'
import { Button } from '@umbrae-lab/ui/components/button'
import { ConfirmDialog } from '@umbrae-lab/ui/components/confirm-dialog'
import { ToastProvider } from '@umbrae-lab/ui/components/toast'

export default function Demo() {
  const [open, setOpen] = useState(false)
  const [removed, setRemoved] = useState(false)
  return (
    <ToastProvider>
      <Button variant="outline" onClick={() => (removed ? setRemoved(false) : setOpen(true))}>
        {removed ? '恢复示例' : '移除示例'}
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        destructive
        title="移除示例？"
        description="仅影响当前预览。"
        confirmLabel="移除"
        onConfirm={async () => {
          await new Promise((resolve) => setTimeout(resolve, 800))
          setRemoved(true)
        }}
      />
    </ToastProvider>
  )
}
