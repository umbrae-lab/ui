import {
  Description,
  FieldError,
  InputGroup,
  TextField,
} from '@umbrae-lab/ui-native/components/field'
import { Input } from '@umbrae-lab/ui-native/components/input'
import { Label } from '@umbrae-lab/ui-native/components/label'
import { useState } from 'react'
import { Text, TextInput, View } from 'react-native'

export default function Demo() {
  const [username, setUsername] = useState('luna')
  const [endpoint, setEndpoint] = useState('cloud.lunabox.app')

  const isNameInvalid = username.trim().length < 3
  const isEndpointInvalid = !endpoint.includes('.')

  return (
    <View className="w-full max-w-xs gap-4">
      <TextField
        isRequired
        isInvalid={isNameInvalid}
        label="同步账号"
        description="用于区分多台设备上的云存档归属。"
        error={isNameInvalid ? '账号名称至少需要 3 个字符。' : undefined}
      >
        <Input
          value={username}
          onChangeText={setUsername}
          invalid={isNameInvalid}
          placeholder="输入同步账号"
        />
      </TextField>

      <TextField isRequired isInvalid={isEndpointInvalid}>
        <Label required invalid={isEndpointInvalid}>
          WebDAV 节点
        </Label>
        <InputGroup
          prefix={<Text className="text-xs font-medium text-muted-foreground">https://</Text>}
          suffix={<Text className="text-xs text-muted-foreground">/dav</Text>}
        >
          <TextInput
            value={endpoint}
            onChangeText={setEndpoint}
            placeholder="输入节点域名"
            className="flex-1 text-sm text-foreground"
          />
        </InputGroup>
        <Description>支持坚果云、Nextcloud 与自建 WebDAV。</Description>
        <FieldError>请输入包含域名的有效节点地址。</FieldError>
      </TextField>
    </View>
  )
}
