import { Input } from '@umbrae-lab/ui-native/components/input'
import { Label } from '@umbrae-lab/ui-native/components/label'
import { Switch } from '@umbrae-lab/ui-native/components/switch'
import { useState } from 'react'
import { Text, View } from 'react-native'

export default function Demo() {
  const [required, setRequired] = useState(true)
  const [invalid, setInvalid] = useState(false)
  const [name, setName] = useState('千恋＊万花')

  return (
    <View className="w-full max-w-xs gap-4">
      <View className="gap-1.5">
        <Label required={required} invalid={invalid}>
          作品名称
        </Label>
        <Input
          value={name}
          onChangeText={setName}
          invalid={invalid}
          placeholder="输入作品展示标题"
        />
      </View>

      <View className="flex-row items-center justify-between rounded-2xl border border-border bg-surface px-3.5 py-2.5">
        <View className="flex-row items-center gap-2">
          <Text className="text-xs text-muted-foreground">必填</Text>
          <Switch size="sm" checked={required} onCheckedChange={setRequired} />
        </View>
        <View className="flex-row items-center gap-2">
          <Text className="text-xs text-muted-foreground">错误态</Text>
          <Switch size="sm" checked={invalid} onCheckedChange={setInvalid} />
        </View>
      </View>

      <View className="flex-row flex-wrap items-center gap-3">
        <Label size="sm">小号标签</Label>
        <Label size="default">默认标签</Label>
        <Label size="lg">大号标签</Label>
        <Label disabled>禁用标签</Label>
      </View>
    </View>
  )
}
