import { Button } from '@umbrae-lab/ui-native/components/button'
import { Spinner } from '@umbrae-lab/ui-native/components/spinner'
import { useState } from 'react'
import { Text, View } from 'react-native'

export default function Demo() {
  const [paused, setPaused] = useState(false)

  return (
    <View className="w-full max-w-xs items-center gap-4">
      <View className="flex-row items-center justify-center gap-5">
        <Spinner size="sm" color="primary" disableAnimation={paused} />
        <Spinner size="default" color="success" disableAnimation={paused} />
        <Spinner size="lg" color="warning" disableAnimation={paused} />
        <Spinner size="default" color="destructive" disableAnimation={paused} />
      </View>

      <View className="w-full items-center rounded-2xl border border-border bg-surface-secondary px-4 py-3">
        <Spinner
          size="default"
          color="primary"
          label={paused ? '动画已暂停' : '正在同步云端存档...'}
          disableAnimation={paused}
        />
      </View>

      <View className="flex-row items-center gap-2">
        <Button size="sm" variant="outline" onPress={() => setPaused((prev) => !prev)}>
          {paused ? '恢复旋转' : '暂停动画'}
        </Button>
        <Text className="text-xs text-muted-foreground">支持 sm / default / lg</Text>
      </View>
    </View>
  )
}
