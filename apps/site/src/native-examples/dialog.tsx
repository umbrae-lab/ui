import { Button } from '@umbrae-lab/ui-native/components/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@umbrae-lab/ui-native/components/dialog'
import { useState } from 'react'
import { Text, View } from 'react-native'

export default function Demo() {
  const [open, setOpen] = useState(false)
  const [status, setStatus] = useState('点击按钮打开确认对话框')

  return (
    <View className="w-full max-w-xs items-center gap-3">
      <Button variant="destructive-soft" onPress={() => setOpen(true)}>
        清理着色器缓存
      </Button>
      <Text className="text-xs text-muted-foreground">{status}</Text>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>确认清理本地缓存？</DialogTitle>
            <DialogDescription>
              将释放 412 MB 着色器与临时编译缓存，不会删除任何游戏本体与云端存档。
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              size="sm"
              variant="outline"
              onPress={() => {
                setOpen(false)
                setStatus('已取消清理操作')
              }}
            >
              取消
            </Button>
            <Button
              size="sm"
              variant="destructive"
              onPress={() => {
                setOpen(false)
                setStatus('已清理 412 MB 缓存')
              }}
            >
              确认清理
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </View>
  )
}
