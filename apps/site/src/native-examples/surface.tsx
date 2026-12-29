import { Button } from '@umbrae-lab/ui-native/components/button'
import { Surface } from '@umbrae-lab/ui-native/components/surface'
import { useState } from 'react'
import { Text, View } from 'react-native'

export default function Demo() {
  const [elevated, setElevated] = useState(true)

  return (
    <View className="w-full max-w-xs gap-3">
      <Surface variant="default" bordered elevated={elevated} className="gap-2.5 p-4">
        <View className="flex-row items-center justify-between">
          <Text className="text-sm font-semibold text-foreground">Default Surface</Text>
          <Button size="sm" variant="soft" onPress={() => setElevated((prev) => !prev)}>
            {elevated ? '关闭阴影' : '开启阴影'}
          </Button>
        </View>
        <Surface variant="secondary" radius="lg" className="gap-1.5 p-3">
          <Text className="text-xs font-medium text-foreground">Secondary 嵌套层</Text>
          <Surface variant="tertiary" radius="md" className="px-3 py-2">
            <Text className="text-xs text-muted-foreground">Tertiary 第三层级容器</Text>
          </Surface>
        </Surface>
      </Surface>
    </View>
  )
}
