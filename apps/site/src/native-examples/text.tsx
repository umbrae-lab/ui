import { Text } from '@umbrae-lab/ui-native/components/text'
import { View } from 'react-native'

export default function Demo() {
  return (
    <View className="w-full max-w-xs gap-1.5">
      <Text variant="h2">ATRI</Text>
      <Text variant="lead">我的挚爱时光</Text>
      <Text variant="body">跨端同步云存档与游玩进度，随时从上次停下的场景继续。</Text>
      <Text variant="muted">冰月青蓝设计语言 · React Native</Text>
      <View className="flex-row items-center gap-2 pt-1">
        <Text variant="code">@umbrae-lab/ui-native</Text>
        <Text variant="caption">v0.1</Text>
      </View>
    </View>
  )
}
