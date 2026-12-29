import { Input } from '@umbrae-lab/ui-native/components/input'
import { useState } from 'react'
import { Text, View } from 'react-native'

export default function Demo() {
  const [host, setHost] = useState('dav.lunabox.app')
  const [alias, setAlias] = useState('')

  const isHostInvalid = host.trim().length === 0

  return (
    <View className="w-full max-w-xs gap-3">
      <Input
        value={host}
        onChangeText={setHost}
        invalid={isHostInvalid}
        placeholder="输入同步服务器地址"
        startContent={<Text className="text-xs font-medium text-muted-foreground">https://</Text>}
        endContent={<Text className="text-xs text-muted-foreground">:443</Text>}
      />

      <Input
        variant="secondary"
        value={alias}
        onChangeText={setAlias}
        placeholder="设备备注名（次级填充）"
      />

      <Input disabled value="仅只读的配置路径 /Games/VN" />

      <Text className="text-xs text-muted-foreground">
        {isHostInvalid ? '服务器地址不能为空' : `当前目标：https://${host}:443`}
      </Text>
    </View>
  )
}
