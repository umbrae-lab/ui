import {
  Menu,
  MenuContent,
  MenuItem,
  MenuLabel,
  MenuSeparator,
  MenuTrigger,
} from '@umbrae-lab/ui-native/components/menu'
import { useState } from 'react'
import { Text, View } from 'react-native'

const SORT_OPTIONS = [
  { id: 'recent', label: '按最近游玩', desc: '优先显示本周打开的作品' },
  { id: 'name', label: '按作品名称', desc: '按拼音与字母顺序排列' },
  { id: 'playtime', label: '按累计时长', desc: '从高到低展示游玩记录' },
]

export default function Demo() {
  const [sortBy, setSortBy] = useState('recent')
  const [notice, setNotice] = useState('')
  const current = SORT_OPTIONS.find((item) => item.id === sortBy) ?? SORT_OPTIONS[0]

  return (
    <View className="w-full max-w-xs items-center gap-3">
      <Menu>
        <MenuTrigger className="h-11 flex-row items-center justify-center rounded-2xl border border-border bg-card px-5">
          <Text className="text-sm font-semibold text-card-foreground">
            排序方式：{current.label}
          </Text>
        </MenuTrigger>
        <MenuContent placement="bottom" align="center">
          <MenuLabel>游戏库排序</MenuLabel>
          {SORT_OPTIONS.map((option) => (
            <MenuItem
              key={option.id}
              selected={sortBy === option.id}
              description={option.desc}
              onPress={() => {
                setSortBy(option.id)
                setNotice(`已切换为「${option.label}」`)
              }}
            >
              {option.label}
            </MenuItem>
          ))}
          <MenuSeparator />
          <MenuItem destructive onPress={() => setNotice('已触发「重置视图筛选」')}>
            重置视图筛选
          </MenuItem>
        </MenuContent>
      </Menu>

      <Text className="text-xs text-muted-foreground">
        {notice || '点击上方按钮展开上下文菜单'}
      </Text>
    </View>
  )
}
