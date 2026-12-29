import { Badge } from '@umbrae-lab/ui-native/components/badge'
import { Button } from '@umbrae-lab/ui-native/components/button'
import {
  Card,
  CardBody,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@umbrae-lab/ui-native/components/card'
import { useState } from 'react'
import { Text, View } from 'react-native'

export default function Demo() {
  const [synced, setSynced] = useState(false)

  return (
    <View className="w-full max-w-xs">
      <Card variant="elevated">
        <CardHeader>
          <View className="flex-row items-center justify-between gap-2">
            <CardTitle>ATRI -My Dear Moments-</CardTitle>
            <Badge variant={synced ? 'success' : 'soft'}>{synced ? '已同步' : '视觉小说'}</Badge>
          </View>
          <CardDescription>上次游玩：2 小时前 · 累计 14.5 小时</CardDescription>
        </CardHeader>
        <CardBody>
          <Text className="text-sm leading-relaxed text-muted-foreground">
            已匹配 Umeshu 兼容层配置与高分屏字体渲染，支持离线启动与自动云存档。
          </Text>
        </CardBody>
        <CardFooter className="justify-end">
          <Button variant="outline" size="sm" onPress={() => setSynced((prev) => !prev)}>
            {synced ? '重新校验' : '同步存档'}
          </Button>
          <Button size="sm">启动游戏</Button>
        </CardFooter>
      </Card>
    </View>
  )
}
