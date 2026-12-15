import { useState } from 'react'
import { SearchInput } from '@umbrae-lab/ui/components/search-input'

export default function Demo() {
  const [value, setValue] = useState('Umi')
  return (
    <div className="w-full max-w-xs">
      <SearchInput
        aria-label="搜索插件"
        variant="pill"
        placeholder="搜索插件…"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onClear={() => setValue('')}
      />
    </div>
  )
}
