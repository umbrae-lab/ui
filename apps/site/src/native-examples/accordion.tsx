import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@umbrae-lab/ui-native/components/accordion'
import { View } from 'react-native'

export default function Demo() {
  return (
    <View className="w-full max-w-xs">
      <Accordion variant="surface" defaultValue="sync">
        <AccordionItem value="sync">
          <AccordionTrigger>云存档如何避免多端冲突？</AccordionTrigger>
          <AccordionContent>
            LunaBox 会在每次退出游戏后记录快照哈希，发现冲突时自动保留双端副本供手动选择。
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="runtime">
          <AccordionTrigger>兼容层配置会修改游戏目录吗？</AccordionTrigger>
          <AccordionContent>
            不会。所有启动规划、字体映射与补丁覆盖均在独立前缀中运行，保持原始游戏目录只读整洁。
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="theme">
          <AccordionTrigger>是否支持深浅色自适应？</AccordionTrigger>
          <AccordionContent>
            冰月青蓝语义色表同时适配浅色与深色模式，并自动响应系统「减少动态效果」设置。
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </View>
  )
}
