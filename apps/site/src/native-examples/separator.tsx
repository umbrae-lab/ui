import { Separator } from '@umbrae-lab/ui-native/components/separator'
import { Text } from '@umbrae-lab/ui-native/components/text'
import { View } from 'react-native'

export default function Demo() {
  return (
    <View className="w-full max-w-xs gap-3 rounded-2xl border border-border bg-card p-4">
      <View className="gap-0.5">
        <Text variant="h4">苍之彼方的四重奏</Text>
        <Text variant="muted">云存档已同步 · 今日 21:30</Text>
      </View>
      <Separator />
      <View className="flex-row items-center gap-3">
        <Text variant="caption">游玩 28h</Text>
        <Separator orientation="vertical" className="h-3.5" />
        <Text variant="caption">存档 12 份</Text>
        <Separator orientation="vertical" className="h-3.5" />
        <Text variant="caption">全语音</Text>
      </View>
    </View>
  )
}
