import { useId } from 'react'
import { Label } from '@umbrae-lab/ui/components/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@umbrae-lab/ui/components/select'

export default function Demo() {
  const id = useId()
  return (
    <div className="grid w-full max-w-64 gap-5">
      <div className="grid gap-2">
        <Label htmlFor={id}>备份频率</Label>
        <Select defaultValue="daily">
          <SelectTrigger id={id} className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="daily">每天备份</SelectItem>
            <SelectItem value="weekly">每周备份</SelectItem>
            <SelectItem value="monthly">每月备份</SelectItem>
            <SelectItem value="manual">手动备份</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="grid gap-2">
        <Label htmlFor={id + '-retention'}>保留策略</Label>
        <Select>
          <SelectTrigger id={id + '-retention'} variant="secondary" className="w-full">
            <SelectValue placeholder="选择保留策略" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="latest" description="仅保留最近一次备份">
              最新版本
            </SelectItem>
            <SelectItem value="month" description="自动清理超过 30 天的备份">
              最近 30 天
            </SelectItem>
            <SelectItem value="all" description="需要更大的存储配额" disabled>
              全部版本
            </SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  )
}
