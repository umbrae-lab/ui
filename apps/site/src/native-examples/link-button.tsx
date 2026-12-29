import { LinkButton } from '@umbrae-lab/ui-native/components/link-button'
import { View } from 'react-native'

export default function Demo() {
  return (
    <View className="w-full max-w-xs items-center gap-3">
      <LinkButton>查看云存档说明</LinkButton>
      <LinkButton external href="https://github.com/umbrae-lab">
        访问 LunaBox 文档
      </LinkButton>
      <View className="flex-row items-center gap-4">
        <LinkButton variant="foreground" underline="always">
          更新日志
        </LinkButton>
        <LinkButton variant="muted" size="sm">
          隐私协议
        </LinkButton>
      </View>
    </View>
  )
}
