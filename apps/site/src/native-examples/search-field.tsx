import { SearchField } from '@umbrae-lab/ui-native/components/search-field'
import { useState } from 'react'
import { Pressable, Text, View } from 'react-native'

const LIBRARY_ITEMS = [
  '千恋＊万花',
  '夏日口袋 REFLECTION BLUE',
  '白昼梦的青空',
  '近月少女的礼仪',
  '星之终途',
]

export default function Demo() {
  const [query, setQuery] = useState('')
  const [variant, setVariant] = useState<'default' | 'pill'>('pill')

  const filtered = LIBRARY_ITEMS.filter((title) =>
    title.toLowerCase().includes(query.trim().toLowerCase()),
  )

  return (
    <View className="w-full max-w-xs gap-3">
      <View className="flex-row items-center gap-2">
        <Pressable
          onPress={() => setVariant('pill')}
          className={`rounded-xl px-3 py-1.5 ${
            variant === 'pill' ? 'bg-primary-soft' : 'bg-secondary'
          }`}
        >
          <Text
            className={`text-xs font-medium ${
              variant === 'pill' ? 'text-primary-soft-foreground' : 'text-secondary-foreground'
            }`}
          >
            胶囊形态
          </Text>
        </Pressable>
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
            默认形态
          </Text>
        </Pressable>
      </View>

      <SearchField
        variant={variant}
        value={query}
        onChangeText={setQuery}
        onClear={() => setQuery('')}
        placeholder="搜索游戏库作品..."
      />

      <View className="gap-1.5 rounded-2xl border border-border bg-surface p-3">
        {filtered.length > 0 ? (
          filtered.map((title) => (
            <Text key={title} className="text-sm text-foreground">
              {title}
            </Text>
          ))
        ) : (
          <Text className="text-xs text-muted-foreground">未找到匹配的作品</Text>
        )}
      </View>
    </View>
  )
}
