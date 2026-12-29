import { Button } from '@umbrae-lab/ui-native/components/button'
import { Tag, TagGroup, TagGroupList } from '@umbrae-lab/ui-native/components/tag-group'
import { useState } from 'react'
import { Text, View } from 'react-native'

const INITIAL_TAGS = [
  { id: 'vn', label: '视觉小说' },
  { id: 'cloud', label: '云存档' },
  { id: 'patch', label: '汉化补丁' },
  { id: 'gamepad', label: '手柄支持' },
  { id: 'cleared', label: '已通关' },
]

export default function Demo() {
  const [items, setItems] = useState(INITIAL_TAGS)
  const [selected, setSelected] = useState<string[]>(['vn', 'cloud'])

  const handleRemove = (key: string) => {
    setItems((prev) => prev.filter((item) => item.id !== key))
    setSelected((prev) => prev.filter((item) => item !== key))
  }

  return (
    <View className="w-full max-w-xs gap-3">
      <TagGroup
        selectionMode="multiple"
        selectedKeys={selected}
        onSelectionChange={setSelected}
        onRemove={handleRemove}
      >
        <TagGroupList>
          {items.map((item) => (
            <Tag key={item.id} id={item.id}>
              {item.label}
            </Tag>
          ))}
        </TagGroupList>
      </TagGroup>
      <View className="flex-row items-center justify-between">
        <Text className="text-xs text-muted-foreground">已选 {selected.length} 项</Text>
        {items.length < INITIAL_TAGS.length ? (
          <Button
            size="sm"
            variant="ghost"
            onPress={() => {
              setItems(INITIAL_TAGS)
              setSelected(['vn', 'cloud'])
            }}
          >
            恢复标签
          </Button>
        ) : null}
      </View>
    </View>
  )
}
