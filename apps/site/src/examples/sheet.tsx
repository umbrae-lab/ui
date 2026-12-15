import { Button } from '@umbrae/ui/components/button'
import { Label } from '@umbrae/ui/components/label'
import { Switch } from '@umbrae/ui/components/switch'
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
  SheetClose,
} from '@umbrae/ui/components/sheet'

export default function Demo() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline">通知设置</Button>
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>通知设置</SheetTitle>
          <SheetDescription>设置仅用于本次演示。</SheetDescription>
        </SheetHeader>
        <Label className="justify-between px-4">
          消息推送
          <Switch defaultChecked />
        </Label>
        <Label className="justify-between px-4">
          每周摘要
          <Switch />
        </Label>
        <SheetFooter>
          <SheetClose asChild>
            <Button>完成</Button>
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
