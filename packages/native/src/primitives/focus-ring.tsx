import { StyleSheet, View } from 'react-native'
import { cn } from '../lib/cn'

export interface FocusRingProps {
  /** 是否显示聚焦/校验高亮环。 */
  active: boolean
  /** 高亮描边颜色（通常为 colors.ring 或 colors.destructive）。 */
  color: string
  /** 与宿主容器一致的圆角类（如 rounded-xl、rounded-lg、rounded-full）。 */
  radiusClassName?: string
}

/**
 * 零布局位移焦点环：外层容器始终保持恒定 1px borderWidth，
 * 聚焦或报错时通过绝对定位浮层向外覆盖 2px 描边，避免 iOS / Android / Web 内部文字抖动位移。
 */
export function FocusRing({ active, color, radiusClassName = 'rounded-xl' }: FocusRingProps) {
  if (!active) return null
  return (
    <View
      pointerEvents="none"
      className={cn(radiusClassName)}
      style={[
        styles.ring,
        {
          borderColor: color,
        },
      ]}
    />
  )
}

const styles = StyleSheet.create({
  ring: {
    position: 'absolute',
    top: -1,
    right: -1,
    bottom: -1,
    left: -1,
    borderWidth: 2,
  },
})
