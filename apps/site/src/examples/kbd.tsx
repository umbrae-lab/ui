import { Kbd, KbdGroup } from '@umbrae-lab/ui/components/kbd'

export default function Demo() {
  return (
    <div className="flex items-center gap-3">
      搜索文档
      <KbdGroup>
        <Kbd>{navigator.platform.includes('Mac') ? '⌘' : 'Ctrl'}</Kbd>
        <Kbd>K</Kbd>
      </KbdGroup>
    </div>
  )
}
