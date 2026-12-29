import {
  type FeedbackVariant,
  PressableFeedback,
} from '@umbrae-lab/ui-native/components/pressable-feedback'
import { useState } from 'react'
import { Text, View } from 'react-native'

const ITEMS: { variant: FeedbackVariant; title: string; hint: string }[] = [
  { variant: 'scale-highlight', title: '缩放 + 高光', hint: '默认卡片与按钮按压反馈' },
  { variant: 'scale', title: '仅轻缩放', hint: '适合深色表面或图标入口' },
  { variant: 'highlight', title: '仅高光遮罩', hint: '适合列表项与菜单条目' },
]

export default function Demo() {
  const [lastPressed, setLastPressed] = useState('轻触任意卡片体验按压反馈')
  const [count, setCount] = useState(0)

  return (
    <View className="w-full max-w-xs gap-2.5">
      {ITEMS.map((item) => (
        <PressableFeedback
          key={item.variant}
          feedback={item.variant}
          onPress={() => {
            setCount((prev) => prev + 1)
            setLastPressed(`已触发「${item.title}」`)
          }}
          className="rounded-2xl border border-border bg-card px-4 py-3"
        >
          <Text className="text-sm font-semibold text-card-foreground">{item.title}</Text>
          <Text className="mt-0.5 text-xs text-muted-foreground">{item.hint}</Text>
        </PressableFeedback>
      ))}
      <Text className="text-center text-xs text-muted-foreground">
        {lastPressed}
        {count > 0 ? ` · 累计 ${count} 次` : ''}
      </Text>
    </View>
  )
}
