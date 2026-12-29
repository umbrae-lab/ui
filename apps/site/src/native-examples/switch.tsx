import { Switch } from '@umbrae-lab/ui-native/components/switch'
import { useState } from 'react'
import { Text, View } from 'react-native'

export default function Demo() {
  const [cloudSync, setCloudSync] = useState(true)
  const [metalHud, setMetalHud] = useState(false)
  const [preload, setPreload] = useState(true)

  return (
    <View className="w-full max-w-xs gap-3 rounded-2xl border border-border bg-surface p-4">
      <View className="flex-row items-center justify-between">
        <Text className="text-sm font-medium text-foreground">自动云存档（小号）</Text>
        <Switch size="sm" checked={cloudSync} onCheckedChange={setCloudSync} />
      </View>

      <View className="flex-row items-center justify-between">
        <Text className="text-sm font-medium text-foreground">性能 HUD 浮层（默认）</Text>
        <Switch checked={metalHud} onCheckedChange={setMetalHud} />
      </View>

      <View className="flex-row items-center justify-between">
        <Text className="text-sm font-medium text-foreground">预加载着色器（大号）</Text>
        <Switch size="lg" checked={preload} onCheckedChange={setPreload} />
      </View>

      <View className="flex-row items-center justify-between">
        <Text className="text-sm text-muted-foreground">实验性兼容层（禁用）</Text>
        <Switch disabled defaultChecked />
      </View>
    </View>
  )
}
