import { RadioGroup, RadioGroupItem } from '@umbrae-lab/ui/components/radio-group'
import { Label } from '@umbrae-lab/ui/components/label'

export default function Demo() {
  return (
    <RadioGroup defaultValue="all" aria-label="版本范围">
      <Label>
        <RadioGroupItem value="all" />
        全部版本
      </Label>
      <Label>
        <RadioGroupItem value="one" />
        指定版本
      </Label>
    </RadioGroup>
  )
}
