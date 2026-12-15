import { useState } from 'react'
import { Popconfirm } from '@umbrae-lab/ui/components/popconfirm'
import { Button } from '@umbrae-lab/ui/components/button'
import { ToastProvider } from '@umbrae-lab/ui/components/toast'

export default function Demo() {
  const [enabled, setEnabled] = useState(true)
  const action = enabled ? '停用' : '启用'
  return (
    <ToastProvider>
      <Popconfirm
        title={action + '示例项目？'}
        destructive={enabled}
        confirmLabel={action}
        onConfirm={async () => {
          await new Promise((resolve) => setTimeout(resolve, 500))
          setEnabled(!enabled)
        }}
      >
        <Button variant="outline">{action}项目</Button>
      </Popconfirm>
    </ToastProvider>
  )
}
