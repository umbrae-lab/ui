import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetDescription,
  BottomSheetFooter,
  BottomSheetHeader,
  BottomSheetTitle,
} from '@umbrae-lab/ui-native/components/bottom-sheet'
import { Button } from '@umbrae-lab/ui-native/components/button'
import { PressableFeedback } from '@umbrae-lab/ui-native/components/pressable-feedback'
import { useState } from 'react'
import { Text, View } from 'react-native'

const PROFILES = [
  { id: 'vulkan', label: 'Vulkan 优先', desc: '推荐 · 较低功耗与稳定 60 FPS' },
  { id: 'dxvk', label: 'DXVK 兼容模式', desc: '适合老旧 Direct3D 9 视觉小说引擎' },
  { id: 'eco', label: '省电静音', desc: '锁定 30 FPS，显著延长续航' },
]

export default function Demo() {
  const [open, setOpen] = useState(false)
  const [selected, setSelected] = useState('vulkan')
  const current = PROFILES.find((item) => item.id === selected) ?? PROFILES[0]

  return (
    <View className="w-full max-w-xs items-center gap-3">
      <Button onPress={() => setOpen(true)}>切换图形方案</Button>
      <Text className="text-xs text-muted-foreground">当前方案：{current.label}</Text>

      <BottomSheet open={open} onOpenChange={setOpen}>
        <BottomSheetContent>
          <BottomSheetHeader>
            <BottomSheetTitle>选择渲染方案</BottomSheetTitle>
            <BottomSheetDescription>向下拖拽顶部指示条或点击遮罩即可关闭。</BottomSheetDescription>
          </BottomSheetHeader>

          <View className="gap-2">
            {PROFILES.map((item) => {
              const active = item.id === selected
              return (
                <PressableFeedback
                  key={item.id}
                  feedback="highlight"
                  onPress={() => setSelected(item.id)}
                  className={
                    active
                      ? 'rounded-2xl border border-primary-border bg-primary-soft px-3.5 py-3'
                      : 'rounded-2xl border border-border bg-surface-secondary px-3.5 py-3'
                  }
                >
                  <Text
                    className={
                      active
                        ? 'text-sm font-semibold text-primary-soft-foreground'
                        : 'text-sm font-semibold text-foreground'
                    }
                  >
                    {item.label}
                  </Text>
                  <Text className="mt-0.5 text-xs text-muted-foreground">{item.desc}</Text>
                </PressableFeedback>
              )
            })}
          </View>

          <BottomSheetFooter>
            <Button size="sm" variant="outline" onPress={() => setOpen(false)}>
              关闭
            </Button>
            <Button size="sm" onPress={() => setOpen(false)}>
              应用配置
            </Button>
          </BottomSheetFooter>
        </BottomSheetContent>
      </BottomSheet>
    </View>
  )
}
