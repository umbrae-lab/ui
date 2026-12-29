import { Badge, Chip } from '@umbrae-lab/ui-native/components/badge'
import { useState } from 'react'
import { Pressable, Text, View } from 'react-native'

const initialTags = ['ATRI', '苍之彼方的四重奏', '云存档']

export default function Demo() {
  const [tags, setTags] = useState(initialTags)

  return (
    <View className="w-full max-w-xs items-center gap-3">
      <View className="flex-row flex-wrap items-center justify-center gap-2">
        <Badge>推荐</Badge>
        <Badge variant="soft">视觉小说</Badge>
        <Badge variant="success">已同步</Badge>
        <Badge variant="warning">更新中</Badge>
        <Badge variant="destructive">冲突</Badge>
        <Badge variant="outline" shape="rounded">
          v1.2
        </Badge>
      </View>
      <View className="flex-row flex-wrap items-center justify-center gap-2">
        {tags.length > 0 ? (
          tags.map((tag) => (
            <Chip
              key={tag}
              variant="secondary"
              onClose={() => setTags((prev) => prev.filter((item) => item !== tag))}
            >
              {tag}
            </Chip>
          ))
        ) : (
          <Pressable onPress={() => setTags(initialTags)}>
            <Text className="text-xs font-medium text-primary">恢复标签</Text>
          </Pressable>
        )}
      </View>
    </View>
  )
}
