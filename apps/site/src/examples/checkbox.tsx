import { Checkbox } from '@umbrae-lab/ui/components/checkbox'
import { Label } from '@umbrae-lab/ui/components/label'

export default function Demo() {
  return (
    <div className="grid gap-4">
      <Label>
        <Checkbox defaultChecked />
        图片
      </Label>
      <Label>
        <Checkbox />
        视频
      </Label>
      <Label>
        <Checkbox defaultChecked="indeterminate" />
        其他文件
      </Label>
    </div>
  )
}
