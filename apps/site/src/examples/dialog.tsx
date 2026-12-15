import { Button } from '@umbrae-lab/ui/components/button'
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from '@umbrae-lab/ui/components/dialog'

export default function Demo() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button>查看详情</Button>
      </DialogTrigger>
      <DialogContent scrollable>
        <DialogTitle>备份详情</DialogTitle>
        <DialogDescription>上次备份包含 24 个文件，共 128 MB。</DialogDescription>
        <DialogClose asChild>
          <Button variant="outline">关闭</Button>
        </DialogClose>
      </DialogContent>
    </Dialog>
  )
}
