import { useState } from 'react'
import { Button } from '@umbrae-lab/ui/components/button'
import { Progress } from '@umbrae-lab/ui/components/progress'

export default function Demo() {
  const [value, setValue] = useState(60)
  return (
    <div className="grid w-full max-w-xs gap-3">
      <div className="flex items-center justify-between">
        <span>同步进度 · {value}%</span>
        <Button size="sm" variant="outline" onClick={() => setValue(value === 100 ? 0 : value + 20)}>
          {value === 100 ? '重置' : '继续'}
        </Button>
      </div>
      <Progress aria-label="同步进度" value={value} />
    </div>
  )
}
