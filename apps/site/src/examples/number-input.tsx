import { useId, useState } from 'react'
import { Label } from '@umbrae-lab/ui/components/label'
import { NumberInput } from '@umbrae-lab/ui/components/number-input'

export default function Demo() {
  const id = useId()
  const [quota, setQuota] = useState<number | undefined>(1024)
  const [copies, setCopies] = useState<number | undefined>(7)
  return (
    <div className="grid w-full max-w-64 gap-5">
      <div className="grid gap-2">
        <Label htmlFor={id}>存储配额</Label>
        <NumberInput id={id} unit="MiB" min={0} step={128} value={quota} onValueChange={setQuota} />
      </div>
      <div className="grid gap-2">
        <Label htmlFor={id + '-copies'}>保留份数</Label>
        <NumberInput
          id={id + '-copies'}
          size="sm"
          unit="份"
          min={1}
          max={30}
          placeholder="1 至 30"
          value={copies}
          onValueChange={setCopies}
        />
      </div>
    </div>
  )
}
