import { TextArea } from '@umbrae-lab/ui-native/components/text-area'
import { useState } from 'react'
import { Pressable, Text, View } from 'react-native'

export default function Demo() {
  const [notes, setNotes] = useState('使用日文区域环境启动，保留全屏比例缩放并开启存档自动备份。')
  const [variant, setVariant] = useState<'default' | 'secondary'>('default')

  return (
    <View className="w-full max-w-xs gap-3">
      <View className="flex-row items-center gap-2">
        <Pressable
          onPress={() => setVariant('default')}
          className={`rounded-xl px-3 py-1.5 ${
            variant === 'default' ? 'bg-primary-soft' : 'bg-secondary'
          }`}
        >
          <Text
            className={`text-xs font-medium ${
              variant === 'default' ? 'text-primary-soft-foreground' : 'text-secondary-foreground'
            }`}
          >
            默认描边
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setVariant('secondary')}
          className={`rounded-xl px-3 py-1.5 ${
            variant === 'secondary' ? 'bg-primary-soft' : 'bg-secondary'
          }`}
        >
          <Text
            className={`text-xs font-medium ${
              variant === 'secondary' ? 'text-primary-soft-foreground' : 'text-secondary-foreground'
            }`}
          >
            次级表面
          </Text>
        </Pressable>
      </View>

      <TextArea
        variant={variant}
        rows={4}
        maxLength={120}
        showCount
        value={notes}
        onChangeText={setNotes}
        placeholder="输入启动说明或补丁记录..."
      />
    </View>
  )
}
