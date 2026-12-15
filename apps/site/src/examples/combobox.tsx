import { useState } from 'react'
import { Combobox } from '@umbrae-lab/ui/components/combobox'

export default function Demo() {
  const [value, setValue] = useState<number>()
  return (
    <Combobox
      className="w-full max-w-xs"
      placeholder="选择租户"
      value={value}
      onValueChange={setValue}
      onClear={() => setValue(undefined)}
      options={[
        { value: 1, label: 'LunaBox' },
        { value: 2, label: 'Umbrae Lab' },
        { value: 3, label: '归档项目', disabled: true },
      ]}
    />
  )
}
