import { Button } from '@umbrae-lab/ui-native/components/button'
import {
  type ToastPlacement,
  ToastProvider,
  useToast,
} from '@umbrae-lab/ui-native/components/toast'
import { useState } from 'react'
import { Text, View } from 'react-native'

function ToastControls({
  placement,
  onTogglePlacement,
}: {
  placement: ToastPlacement
  onTogglePlacement: () => void
}) {
  const toast = useToast()

  const handlePromise = () => {
    const task = new Promise<string>((resolve) => {
      setTimeout(() => resolve('12.4 MB'), 1300)
    })
    void toast.promise(task, {
      loading: { title: '正在上传存档...', description: '正在连接 WebDAV 服务器' },
      success: (size) => ({ title: '存档上传成功', description: `本次已增量同步 ${size}` }),
      error: '上传失败，请稍后重试',
    })
  }

  return (
    <View className="w-full max-w-xs gap-2.5">
      <View className="flex-row flex-wrap items-center justify-center gap-2">
        <Button
          size="sm"
          variant="soft"
          onPress={() =>
            toast({
              title: '已加入下载队列',
              description: '补丁将在 Wi-Fi 环境下自动完成。',
              variant: 'info',
            })
          }
        >
          信息
        </Button>
        <Button
          size="sm"
          variant="outline"
          onPress={() =>
            toast({
              title: '元数据已更新',
              description: '封面与标签已写入本地索引。',
              variant: 'success',
            })
          }
        >
          成功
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
        <Button
          size="sm"
          variant="destructive-soft"
          onPress={() =>
            toast({
              title: '启动失败',
              description: '缺少所需字体包，请检查前缀配置。',
              variant: 'error',
            })
          }
        >
          错误
        </Button>
      </View>

      <View className="flex-row items-center justify-center gap-2">
        <Button size="sm" onPress={handlePromise}>
          异步任务 Promise
        </Button>
        <Button size="sm" variant="ghost" onPress={onTogglePlacement}>
          位置：{placement === 'bottom' ? '底部' : '顶部'}
        </Button>
      </View>

      <Text className="text-center text-xs text-muted-foreground">
        支持左右或沿边缘滑动手势关闭通知
      </Text>
    </View>
  )
}

export default function Demo() {
  const [placement, setPlacement] = useState<ToastPlacement>('bottom')

  return (
    <ToastProvider placement={placement} maxVisible={3}>
      <ToastControls
        placement={placement}
        onTogglePlacement={() => setPlacement((prev) => (prev === 'bottom' ? 'top' : 'bottom'))}
      />
    </ToastProvider>
  )
}
