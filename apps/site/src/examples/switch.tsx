import { Label } from '@umbrae-lab/ui/components/label'
import { Switch } from '@umbrae-lab/ui/components/switch'

export default function Demo() {
  return (
    <div className="grid gap-4">
      <Label className="justify-between gap-8">
        自动备份
        <Switch defaultChecked />
      </Label>
      <Label className="justify-between">
        同步通知
        <Switch size="sm" />
      </Label>
      <Label className="justify-between">
        只读模式
        <Switch disabled />
      </Label>
    </div>
  )
}
