import { Button } from '@umbrae-lab/ui-native/components/button'
import { Label } from '@umbrae-lab/ui-native/components/label'
import { Switch } from '@umbrae-lab/ui-native/components/switch'
import {
  type ToastPlacement,
  ToastProvider,
  useToast,
} from '@umbrae-lab/ui-native/components/toast'
import { useState } from 'react'
import { Text, View } from 'react-native'

function ToastControls() {
  const toast = useToast()

  const showStack = () => {
    toast({ title: '发现 12 个新文件', variant: 'info' })
    toast({ title: '存储空间剩余 10%', variant: 'warning' })
    toast({
      title: '备份完成',
      description: '成功将 12 个文件同步至云端。',
      variant: 'success',
    })
  }

  const upload = (fail: boolean) => {
    const task = new Promise<string>((resolve, reject) => {
      setTimeout(() => {
        if (fail) reject(new Error('连接超时，请稍后重试。'))
        else resolve('存档.zip')
      }, 1500)
    })
    void toast
      .promise(task, {
        loading: '正在上传备份…',
        success: (file) => `${file} 上传成功`,
        error: (reason) => ({
          title: '上传失败',
          description: reason instanceof Error ? reason.message : '请稍后重试。',
        }),
      })
      .catch(() => {})
  }

  return (
    <View className="w-full gap-2.5">
      <View className="flex-row flex-wrap items-center justify-center gap-2">
        <Button
          size="sm"
          onPress={() => toast({ title: '设置保存成功', variant: 'success' })}
        >
          显示通知
        </Button>
        <Button size="sm" variant="outline" onPress={showStack}>
          堆叠三条
        </Button>
        <Button
          size="sm"
          variant="outline"
          onPress={() =>
            toast({
              title: '存储空间不足',
              description: '剩余可用空间低于 1 GB。',
              variant: 'warning',
              action: {
                label: '去清理',
                onPress: () => toast({ title: '已打开缓存管理', variant: 'info' }),
              },
            })
          }
        >
          警告 + 操作
        </Button>
      </View>

      <View className="flex-row flex-wrap items-center justify-center gap-2">
        <Button size="sm" variant="outline" onPress={() => upload(false)}>
          模拟上传成功
        </Button>
        <Button size="sm" variant="destructive-soft" onPress={() => upload(true)}>
          模拟上传失败
        </Button>
      </View>

      <Text className="text-center text-xs text-muted-foreground">
        点击堆叠卡片可展开并暂停倒计时，左右滑动可关闭
      </Text>
    </View>
  )
}

export default function Demo() {
  const [placement, setPlacement] = useState<ToastPlacement>('bottom')
  const [expanded, setExpanded] = useState(false)

  return (
    <ToastProvider placement={placement} isExpanded={expanded} maxVisibleToasts={3}>
      <View className="w-full max-w-xs gap-4">
        <View className="flex-row items-center justify-between gap-2">
          <Button
            size="sm"
            variant="outline"
            onPress={() => setPlacement((prev) => (prev === 'bottom' ? 'top' : 'bottom'))}
          >
            位置：{placement === 'bottom' ? '底部' : '顶部'}
          </Button>
          <View className="flex-row items-center gap-2">
            <Switch size="sm" checked={expanded} onCheckedChange={setExpanded} />
            <Label onPress={() => setExpanded((prev) => !prev)}>始终展开</Label>
          </View>
        </View>
        <ToastControls />
      </View>
    </ToastProvider>
  )
}
