import { Avatar, AvatarFallback, UserAvatar } from '@umbrae-lab/ui-native/components/avatar'
import { View } from 'react-native'

export default function Demo() {
  return (
    <View className="w-full max-w-xs items-center gap-3">
      <View className="flex-row items-center gap-2.5">
        <UserAvatar name="亚托莉" size="xs" />
        <UserAvatar name="明日香" size="sm" />
        <UserAvatar name="LunaBox" size="default" />
        <UserAvatar name="ATRI" size="lg" radius="lg" />
        <Avatar size="xl" radius="full">
          <AvatarFallback
            className="bg-primary text-primary-foreground"
            textClassName="text-primary-foreground"
          >
            海
          </AvatarFallback>
        </Avatar>
      </View>
    </View>
  )
}
