import {
  ControlField,
  ControlFieldContent,
  ControlFieldDescription,
  ControlFieldTitle,
} from '@umbrae-lab/ui-native/components/control-field'
import { Switch } from '@umbrae-lab/ui-native/components/switch'
import { useState } from 'react'
import { Text, View } from 'react-native'

export default function Demo() {
  const [autoSync, setAutoSync] = useState(true)
  const [wifiOnly, setWifiOnly] = useState(true)
  const [encrypt, setEncrypt] = useState(false)

  return (
    <View className="w-full max-w-xs gap-2.5">
      <ControlField
        variant="card"
        onPress={() => setAutoSync((prev) => !prev)}
        control={<Switch checked={autoSync} onCheckedChange={setAutoSync} />}
      >
        <ControlFieldContent>
          <ControlFieldTitle>退出时自动云同步</ControlFieldTitle>
          <ControlFieldDescription>检测到存档变更后增量上传至 WebDAV</ControlFieldDescription>
        </ControlFieldContent>
      </ControlField>

      <ControlField
        variant="card"
        title="仅在 Wi-Fi 下同步"
        description="避免移动蜂窝网络消耗过多流量"
        onPress={() => setWifiOnly((prev) => !prev)}
        control={<Switch checked={wifiOnly} onCheckedChange={setWifiOnly} />}
      />

      <ControlField
        variant="card"
        title="端到端存档加密"
        description="使用本机密钥加密后再上传云端"
        disabled={!autoSync}
        onPress={() => setEncrypt((prev) => !prev)}
        control={<Switch disabled={!autoSync} checked={encrypt} onCheckedChange={setEncrypt} />}
      />

      <Text className="text-center text-xs text-muted-foreground">
        状态：{autoSync ? (wifiOnly ? '仅 Wi-Fi 自动同步' : '全网络自动同步') : '云同步已暂停'}
      </Text>
    </View>
  )
}
