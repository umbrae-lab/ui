import { ScrollShadow } from '@umbrae-lab/ui-native/components/scroll-shadow'
import { Text, View } from 'react-native'

const ENTRIES = [
  { id: '1', title: 'ATRI -My Dear Moments-', meta: '已同步 · 14.5h' },
  { id: '2', title: '苍之彼方的四重奏', meta: '已同步 · 32.0h' },
  { id: '3', title: '千恋＊万花', meta: '本地优先 · 21.4h' },
  { id: '4', title: 'Summer Pockets REFLECTION BLUE', meta: '已同步 · 46.2h' },
  { id: '5', title: '白色相簿 2', meta: '已同步 · 58.0h' },
  { id: '6', title: '星之终途', meta: '未开始 · 0.0h' },
  { id: '7', title: '魔法使之夜', meta: '已同步 · 18.6h' },
]

export default function Demo() {
  return (
    <View className="w-full max-w-xs overflow-hidden rounded-2xl border border-border bg-background">
      <ScrollShadow className="h-44" contentContainerClassName="gap-2 p-3">
        {ENTRIES.map((entry) => (
          <View
            key={entry.id}
            className="flex-row items-center justify-between rounded-xl bg-surface-secondary px-3 py-2.5"
          >
            <Text className="flex-1 text-xs font-medium text-foreground" numberOfLines={1}>
              {entry.title}
            </Text>
            <Text className="pl-2 text-[11px] text-muted-foreground">{entry.meta}</Text>
          </View>
        ))}
      </ScrollShadow>
    </View>
  )
}
