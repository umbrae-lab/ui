import { Badge } from '@umbrae-lab/ui-native/components/badge'
import {
  ListGroup,
  ListGroupItem,
  ListGroupItemContent,
  ListGroupItemDescription,
  ListGroupItemSuffix,
  ListGroupItemTitle,
} from '@umbrae-lab/ui-native/components/list-group'
import { useState } from 'react'
import { Text, View } from 'react-native'

export default function Demo() {
  const [activeItem, setActiveItem] = useState('云存档同步')

  return (
    <View className="w-full max-w-xs gap-2.5">
      <ListGroup>
        <ListGroupItem showChevron onPress={() => setActiveItem('云存档同步')}>
          <ListGroupItemContent>
            <ListGroupItemTitle>云存档同步</ListGroupItemTitle>
            <ListGroupItemDescription>退出游戏后自动加密上传</ListGroupItemDescription>
          </ListGroupItemContent>
          <ListGroupItemSuffix>
            <Badge variant="success">已开启</Badge>
          </ListGroupItemSuffix>
        </ListGroupItem>
        <ListGroupItem showChevron onPress={() => setActiveItem('图形后端')}>
          <ListGroupItemContent>
            <ListGroupItemTitle>图形后端</ListGroupItemTitle>
            <ListGroupItemDescription>Vulkan · DXVK 增量呈现</ListGroupItemDescription>
          </ListGroupItemContent>
          <ListGroupItemSuffix>
            <Text className="text-xs text-muted-foreground">自动</Text>
          </ListGroupItemSuffix>
        </ListGroupItem>
        <ListGroupItem disabled>
          <ListGroupItemContent>
            <ListGroupItemTitle>实验性插件沙箱</ListGroupItemTitle>
            <ListGroupItemDescription>当前版本暂不可用</ListGroupItemDescription>
          </ListGroupItemContent>
        </ListGroupItem>
      </ListGroup>
      <Text className="text-center text-xs text-muted-foreground">最近点击：{activeItem}</Text>
    </View>
  )
}
