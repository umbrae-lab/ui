import { Slider } from '@umbrae-lab/ui-native/components/slider'
import { useState } from 'react'
import { Text, View } from 'react-native'

export default function Demo() {
  const [fpsCap, setFpsCap] = useState(60)
  const [volume, setVolume] = useState(80)
  const [committed, setCommitted] = useState('60 FPS · 音量 80%')

  return (
    <View className="w-full max-w-xs gap-5 rounded-2xl border border-border bg-surface p-4">
      <Slider
        label="帧率上限"
        showValue
        min={30}
        max={120}
        step={15}
        value={fpsCap}
        onValueChange={setFpsCap}
        onValueCommit={(val) => setCommitted(`${val} FPS · 音量 ${volume}%`)}
        formatValue={(val) => `${val} FPS`}
      />

      <Slider
        label="游戏主音量"
        showValue
        min={0}
        max={100}
        step={5}
        size="sm"
        value={volume}
        onValueChange={setVolume}
        onValueCommit={(val) => setCommitted(`${fpsCap} FPS · 音量 ${val}%`)}
        formatValue={(val) => `${val}%`}
      />

      <Text className="text-xs text-muted-foreground">已应用配置：{committed}</Text>
    </View>
  )
}
