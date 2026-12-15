import { useState } from 'react'
import { Button } from '@umbrae-lab/ui/components/button'
import { Label } from '@umbrae-lab/ui/components/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@umbrae-lab/ui/components/select'
import { Switch } from '@umbrae-lab/ui/components/switch'
import { ToastProvider, useToast, type ToastPlacement } from '@umbrae-lab/ui/components/toast'

const positions: Record<ToastPlacement, string> = {
  'top start': '左上角',
  top: '顶部居中',
  'top end': '右上角',
  'bottom start': '左下角',
  bottom: '底部居中',
  'bottom end': '右下角',
}

function Notifications() {
  const notify = useToast()

  function showStack() {
    notify({ title: '发现 12 个新文件' })
    notify({ title: '存储空间剩余 10%', variant: 'warning' })
    notify({ title: '备份完成', description: '成功将 12 个文件同步至云端。', variant: 'success' })
  }

  function upload(fail: boolean) {
    const task = new Promise<string>((resolve, reject) => {
      setTimeout(() => {
        if (fail) reject(new Error('连接超时，请稍后重试。'))
        else resolve('存档.zip')
      }, 1800)
    })
    return notify.promise(task, {
      loading: '正在上传备份…',
      success: (file) => `${file} 上传成功`,
      error: (reason) => ({ title: '上传失败', description: reason instanceof Error ? reason.message : '请稍后重试。' }),
    })
  }

  return (
    <div className="grid grid-cols-2 gap-2">
      <Button onClick={() => notify({ title: '设置保存成功', variant: 'success' })}>显示通知</Button>
      <Button variant="outline" onClick={showStack}>堆叠三条</Button>
      <Button variant="outline" onClick={() => upload(false)}>模拟上传成功</Button>
      <Button variant="outline" onClick={() => upload(true)}>模拟上传失败</Button>
    </div>
  )
}

export default function Demo() {
  const [placement, setPlacement] = useState<ToastPlacement>('bottom')
  const [expanded, setExpanded] = useState(false)
  return (
    <div className="grid w-full max-w-xs gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Select value={placement} onValueChange={(value) => setPlacement(value as ToastPlacement)}>
          <SelectTrigger aria-label="通知位置" className="w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(positions).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Label>
          <Switch size="sm" checked={expanded} onCheckedChange={setExpanded} />
          始终展开
        </Label>
      </div>
      <ToastProvider placement={placement} isExpanded={expanded}>
        <Notifications />
      </ToastProvider>
    </div>
  )
}
