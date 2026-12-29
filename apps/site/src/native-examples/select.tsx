import { Label } from '@umbrae-lab/ui-native/components/label'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from '@umbrae-lab/ui-native/components/select'
import { useState } from 'react'
import { Text, View } from 'react-native'

export default function Demo() {
  const [locale, setLocale] = useState('ja-JP')
  const [node, setNode] = useState('tokyo')

  return (
    <View className="w-full max-w-xs gap-4">
      <View className="gap-1.5">
        <Label>运行区域环境（浮层 Popover）</Label>
        <Select presentation="popover" value={locale} onValueChange={setLocale}>
          <SelectTrigger>
            <SelectValue placeholder="选择系统区域" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectLabel>常用区域</SelectLabel>
              <SelectItem
                value="ja-JP"
                label="日本語 (Shift-JIS)"
                description="多数日文视觉小说默认环境"
              />
              <SelectItem value="zh-CN" label="简体中文 (GBK)" description="适用于简体汉化补丁" />
              <SelectItem
                value="zh-TW"
                label="繁體中文 (Big5)"
                description="适用于繁体中文发行版"
              />
            </SelectGroup>
            <SelectSeparator />
            <SelectItem value="en-US" label="English (UTF-8)" />
          </SelectContent>
        </Select>
      </View>

      <View className="gap-1.5">
        <Label>云存档节点（底部抽屉 Bottom Sheet）</Label>
        <Select presentation="bottom-sheet" value={node} onValueChange={setNode}>
          <SelectTrigger variant="secondary">
            <SelectValue placeholder="选择同步节点" />
          </SelectTrigger>
          <SelectContent sheetTitle="选择云存档同步节点">
            <SelectItem
              value="tokyo"
              label="东京节点 · ap-northeast-1"
              description="延迟约 38 ms"
            />
            <SelectItem
              value="singapore"
              label="新加坡节点 · ap-southeast-1"
              description="延迟约 52 ms"
            />
            <SelectItem value="hongkong" label="香港节点 · cn-hk-1" description="延迟约 24 ms" />
            <SelectItem
              value="custom"
              label="自建 WebDAV"
              disabled
              description="请先在同步设置中绑定"
            />
          </SelectContent>
        </Select>
      </View>

      <Text className="text-xs text-muted-foreground">
        已选：{locale} · 节点 {node}
      </Text>
    </View>
  )
}
