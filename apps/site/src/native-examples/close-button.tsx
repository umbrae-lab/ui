import { CloseButton } from '@umbrae-lab/ui-native/components/close-button'
import { useState } from 'react'
import { Text, View } from 'react-native'

export default function Demo() {
  const [count, setCount] = useState(0)

  return (
    <View className="w-full max-w-xs items-center gap-3">
      <View className="flex-row items-center gap-3">
        <CloseButton size="sm" variant="ghost" onPress={() => setCount((c) => c + 1)} />
        <CloseButton variant="secondary" onPress={() => setCount((c) => c + 1)} />
        <CloseButton size="lg" variant="outline" onPress={() => setCount((c) => c + 1)} />
      </View>
      <Text className="text-xs text-muted-foreground">
        {count > 0 ? `已触发关闭 ${count} 次` : '点击任意关闭按钮体验按压反馈'}
      </Text>
    </View>
  )
}
