import { RadioGroup, RadioGroupItem } from '@umbrae-lab/ui-native/components/radio-group'
import { useState } from 'react'
import { Text, View } from 'react-native'

const BACKEND_LABELS: Record<string, string> = {
  vulkan: 'Vulkan + DXVK',
  metal: 'Metal 增量呈现',
  opengl: 'OpenGL 兼容模式',
}

export default function Demo() {
  const [backend, setBackend] = useState('vulkan')

  return (
    <View className="w-full max-w-xs gap-3 rounded-2xl border border-border bg-surface p-4">
      <RadioGroup value={backend} onValueChange={setBackend}>
        <RadioGroupItem
          value="vulkan"
          label="Vulkan（推荐）"
          description="启用 DXVK 原生管线，适合骁龙 8 Gen 2/3 设备。"
        />
        <RadioGroupItem
          value="metal"
          label="Metal"
          description="Apple Silicon 专属增量合成，低功耗与低延迟。"
        />
        <RadioGroupItem
          value="opengl"
          label="OpenGL 兼容"
          description="针对早期引擎作品提供更高兼容性。"
        />
      </RadioGroup>

      <Text className="text-xs text-muted-foreground">
        当前渲染后端：{BACKEND_LABELS[backend] ?? backend}
      </Text>
    </View>
  )
}
