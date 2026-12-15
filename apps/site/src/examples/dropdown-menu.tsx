import { useState } from 'react'
import { Button } from '@umbrae-lab/ui/components/button'
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from '@umbrae-lab/ui/components/dropdown-menu'

export default function Demo() {
  const [order, setOrder] = useState('按名称排序')
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">{order}</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuRadioGroup value={order} onValueChange={setOrder}>
          <DropdownMenuRadioItem value="按名称排序">按名称排序</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="按时间排序">按时间排序</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
