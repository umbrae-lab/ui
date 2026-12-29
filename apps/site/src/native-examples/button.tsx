import { Button } from '@umbrae-lab/ui-native/components/button'
import { useState } from 'react'
import { View } from 'react-native'

export default function Demo() {
  const [loading, setLoading] = useState(false)

  const handleSave = () => {
    setLoading(true)
    setTimeout(() => setLoading(false), 1200)
  }

  return (
    <View className="w-full max-w-xs gap-3">
      <View className="flex-row flex-wrap items-center justify-center gap-2.5">
        <Button loading={loading} onPress={handleSave}>
          {loading ? '保存中...' : '保存设置'}
        </Button>
        <Button variant="soft">云存档</Button>
        <Button variant="secondary">次要</Button>
        <Button variant="outline">取消</Button>
        <Button variant="destructive-soft">清除缓存</Button>
        <Button variant="ghost">更多</Button>
        <Button isDisabled>已禁用</Button>
      </View>
    </View>
  )
}
