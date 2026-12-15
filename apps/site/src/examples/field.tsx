import { useState } from 'react'
import { Field } from '@umbrae-lab/ui/components/field'
import { Input } from '@umbrae-lab/ui/components/input'

export default function Demo() {
  const [value, setValue] = useState('Lu')
  const invalid = value.trim().length < 3
  return (
    <div className="w-full max-w-xs">
      <Field id="username" label="用户名" error={invalid ? '请至少输入 3 个字符' : undefined}>
        <Input
          id="username"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          aria-invalid={invalid}
          aria-describedby={invalid ? 'username-error' : undefined}
        />
      </Field>
    </div>
  )
}
