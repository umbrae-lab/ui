import { Checkbox } from '@umbrae-lab/ui-native/components/checkbox'
import { useState } from 'react'
import { Text, View } from 'react-native'

const OPTION_ITEMS = [
  { id: 'backup', label: '启动前自动备份本地存档' },
  { id: 'font', label: '启用高分辨率字体替换' },
  { id: 'fps', label: '限制后台窗口帧率为 30 FPS' },
] as const

export default function Demo() {
  const [selected, setSelected] = useState<string[]>(['backup', 'font'])

  const allChecked = selected.length === OPTION_ITEMS.length
  const noneChecked = selected.length === 0
  const parentState = allChecked ? true : noneChecked ? false : 'indeterminate'

  const toggleAll = (next: boolean) => {
    setSelected(next ? OPTION_ITEMS.map((item) => item.id) : [])
  }

  const toggleItem = (id: string, checked: boolean) => {
    setSelected((prev) => (checked ? [...prev, id] : prev.filter((item) => item !== id)))
  }

  return (
    <View className="w-full max-w-xs gap-3 rounded-2xl border border-border bg-surface p-4">
      <Checkbox checked={parentState} onCheckedChange={toggleAll} label="全选启动优化项" />
      <View className="h-px bg-separator" />
      <View className="gap-2.5 pl-1">
        {OPTION_ITEMS.map((item) => (
          <Checkbox
            key={item.id}
            checked={selected.includes(item.id)}
            onCheckedChange={(checked) => toggleItem(item.id, checked)}
            label={item.label}
          />
        ))}
      </View>
      <Text className="text-xs text-muted-foreground">
        已启用 {selected.length} / {OPTION_ITEMS.length} 项优化
      </Text>
    </View>
  )
}
