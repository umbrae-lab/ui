import { Input } from '@umbrae-lab/ui/components/input'
import { Label } from '@umbrae-lab/ui/components/label'

export default function Demo() {
  return (
    <div className="grid w-full max-w-xs gap-2">
      <Label htmlFor="nickname">显示名称</Label>
      <Input id="nickname" defaultValue="Luna" />
    </div>
  )
}
