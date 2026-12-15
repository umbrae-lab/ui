import { useState } from 'react'
import { Label } from '@umbrae-lab/ui/components/label'
import { Pagination, type PaginationProps } from '@umbrae-lab/ui/components/pagination'
import { RadioGroup, RadioGroupItem } from '@umbrae-lab/ui/components/radio-group'
import { Switch } from '@umbrae-lab/ui/components/switch'

export default function Demo() {
  const [current, setCurrent] = useState({ page: 7, pageSize: 10 })
  const [size, setSize] = useState<PaginationProps['size']>('md')
  const [showSummary, setShowSummary] = useState(true)
  const [simple, setSimple] = useState(false)

  return (
    <div className="grid w-full min-w-0 grid-cols-1 gap-8">
      <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-4">
        <RadioGroup
          aria-label="分页尺寸"
          className="flex gap-4"
          value={size}
          onValueChange={(value) => setSize(value as PaginationProps['size'])}
        >
          <Label>
            <RadioGroupItem value="sm" />小
          </Label>
          <Label>
            <RadioGroupItem value="md" />中
          </Label>
          <Label>
            <RadioGroupItem value="lg" />大
          </Label>
        </RadioGroup>
        <Label>
          <Switch size="sm" checked={showSummary} onCheckedChange={setShowSummary} />
          显示摘要
        </Label>
        <Label>
          <Switch size="sm" checked={simple} onCheckedChange={setSimple} />
          简化模式
        </Label>
      </div>
      <Pagination
        {...current}
        total={126}
        pageSizes={simple ? undefined : [10, 20, 50]}
        size={size}
        showSummary={showSummary}
        simple={simple}
        onPageChange={(page, pageSize) => setCurrent({ page, pageSize })}
      />
    </div>
  )
}
