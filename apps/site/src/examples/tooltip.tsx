import { Button } from '@umbrae/ui/components/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@umbrae/ui/components/tooltip'

export default function Demo() {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="outline">悬停或使用 Tab 键</Button>
      </TooltipTrigger>
      <TooltipContent sideOffset={6}>这里是辅助说明</TooltipContent>
    </Tooltip>
  )
}
