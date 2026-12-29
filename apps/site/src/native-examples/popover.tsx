import { Button } from '@umbrae-lab/ui-native/components/button'
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from '@umbrae-lab/ui-native/components/popover'
import { useState } from 'react'
import { Text, View } from 'react-native'

export default function Demo() {
  const [placement, setPlacement] = useState<'bottom' | 'top'>('bottom')

  return (
    <View className="w-full max-w-xs items-center gap-3">
      <View className="flex-row items-center gap-2">
        <Button
          size="sm"
          variant={placement === 'bottom' ? 'soft' : 'outline'}
          onPress={() => setPlacement('bottom')}
        >
          下方弹出
        </Button>
        <Button
          size="sm"
          variant={placement === 'top' ? 'soft' : 'outline'}
          onPress={() => setPlacement('top')}
        >
          上方弹出
        </Button>
      </View>

      <Popover>
        <PopoverTrigger className="h-11 flex-row items-center justify-center rounded-2xl border border-primary-border bg-primary-soft px-5">
          <Text className="text-sm font-semibold text-primary-soft-foreground">查看同步详情</Text>
        </PopoverTrigger>
        <PopoverContent placement={placement} align="center">
          <PopoverTitle>WebDAV 实时同步</PopoverTitle>
          <PopoverDescription>
            最近一次备份于 2 分钟前完成，共保护 14 个作品存档，遇边界会自动翻转避障。
          </PopoverDescription>
          <View className="mt-3 flex-row justify-end">
            <PopoverClose className="rounded-xl bg-secondary px-3 py-1.5">
              <Text className="text-xs font-medium text-secondary-foreground">知道了</Text>
            </PopoverClose>
          </View>
        </PopoverContent>
      </Popover>
    </View>
  )
}
