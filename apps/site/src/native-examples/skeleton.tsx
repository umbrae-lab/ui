import { Button } from '@umbrae-lab/ui-native/components/button'
import {
  Skeleton,
  SkeletonGroup,
  type SkeletonVariant,
} from '@umbrae-lab/ui-native/components/skeleton'
import { useState } from 'react'
import { Text, View } from 'react-native'

export default function Demo() {
  const [isLoading, setIsLoading] = useState(true)
  const [variant, setVariant] = useState<SkeletonVariant>('pulse')

  return (
    <View className="w-full max-w-xs gap-3">
      <View className="flex-row items-center justify-between gap-2">
        <Button size="sm" variant="soft" onPress={() => setIsLoading((prev) => !prev)}>
          {isLoading ? '显示真实内容' : '切换为骨架态'}
        </Button>
        <Button
          size="sm"
          variant="outline"
          onPress={() => setVariant((prev) => (prev === 'pulse' ? 'shimmer' : 'pulse'))}
        >
          模式：{variant === 'pulse' ? '脉冲' : '扫光'}
        </Button>
      </View>

      <SkeletonGroup
        isLoading={isLoading}
        variant={variant}
        className="rounded-2xl border border-border bg-card p-4"
      >
        <View className="flex-row items-center gap-3">
          <Skeleton className="h-12 w-12 rounded-xl">
            <View className="h-12 w-12 items-center justify-center rounded-xl bg-primary-soft">
              <Text className="text-sm font-bold text-primary-soft-foreground">LB</Text>
            </View>
          </Skeleton>
          <View className="flex-1 gap-1.5">
            <Skeleton className="h-4 w-32 rounded-md">
              <Text className="text-sm font-semibold text-card-foreground">
                夏之雨 · 冰月典藏版
              </Text>
            </Skeleton>
            <Skeleton className="h-3 w-44 rounded-md">
              <Text className="text-xs text-muted-foreground">
                上次游玩：12 分钟前 · 累计 18.4 小时
              </Text>
            </Skeleton>
          </View>
        </View>
        <Skeleton className="h-3.5 w-full rounded-md">
          <Text className="text-xs leading-5 text-muted-foreground">
            已自动关联 VNDB 元数据与本地汉化补丁，云端存档同步正常。
          </Text>
        </Skeleton>
      </SkeletonGroup>
    </View>
  )
}
