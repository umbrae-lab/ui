import { Button } from '@umbrae-lab/ui-native/components/button'
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  type TabsVariant,
} from '@umbrae-lab/ui-native/components/tabs'
import { useState } from 'react'
import { Text, View } from 'react-native'

export default function Demo() {
  const [variant, setVariant] = useState<TabsVariant>('primary')

  return (
    <View className="w-full max-w-xs gap-3">
      <View className="flex-row items-center justify-between">
        <Text className="text-xs text-muted-foreground">
          当前样式：{variant === 'primary' ? '胶囊滑块' : '底部指示条'}
        </Text>
        <Button
          size="sm"
          variant="outline"
          onPress={() => setVariant((prev) => (prev === 'primary' ? 'secondary' : 'primary'))}
        >
          切换变体
        </Button>
      </View>
      <Tabs defaultValue="overview" variant={variant}>
        <TabsList>
          <TabsTrigger value="overview">概览</TabsTrigger>
          <TabsTrigger value="saves">云存档</TabsTrigger>
          <TabsTrigger value="plugins">插件</TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="rounded-xl bg-surface-secondary p-3.5">
          <Text className="text-xs leading-relaxed text-muted-foreground">
            已安装 24 部作品，本周累计游玩 6.5 小时，全部元数据已同步。
          </Text>
        </TabsContent>
        <TabsContent value="saves" className="rounded-xl bg-surface-secondary p-3.5">
          <Text className="text-xs leading-relaxed text-muted-foreground">
            最近备份：5 分钟前 · 已占用云端空间 128 MB / 2 GB。
          </Text>
        </TabsContent>
        <TabsContent value="plugins" className="rounded-xl bg-surface-secondary p-3.5">
          <Text className="text-xs leading-relaxed text-muted-foreground">
            已启用 VNDB 元数据抓取、WebDAV 同步与实时帧率浮窗。
          </Text>
        </TabsContent>
      </Tabs>
    </View>
  )
}
