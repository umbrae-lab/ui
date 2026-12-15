import { Popover, PopoverTrigger, PopoverContent, PopoverTitle } from '@umbrae-lab/ui/components/popover'
import { Button } from '@umbrae-lab/ui/components/button'
import { Label } from '@umbrae-lab/ui/components/label'
import { Switch } from '@umbrae-lab/ui/components/switch'

export default function Demo() {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline">显示设置</Button>
      </PopoverTrigger>
      <PopoverContent aria-label="显示设置">
        <PopoverTitle className="mb-4">显示设置</PopoverTitle>
        <Label className="justify-between">
          显示归档内容
          <Switch />
        </Label>
      </PopoverContent>
    </Popover>
  )
}
