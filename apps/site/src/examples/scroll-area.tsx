import { useState } from 'react'
import { Button } from '@umbrae-lab/ui/components/button'
import { ScrollArea } from '@umbrae-lab/ui/components/scroll-area'

const folders = ['照片图库', '项目文档', '旅行视频', '个人笔记', '电子书', '音乐收藏', '录音与访谈', '设计稿']

export default function Demo() {
  const [all, setAll] = useState(true)
  const [orientation, setOrientation] = useState<'vertical' | 'horizontal' | 'both'>('vertical')
  const horizontal = orientation === 'horizontal'

  return (
    <section className="w-full min-w-0 max-w-sm space-y-3">
      <div className="flex flex-wrap items-center gap-1">
        {(['vertical', 'horizontal', 'both'] as const).map((value, index) => (
          <Button
            key={value}
            size="sm"
            variant={orientation === value ? 'secondary' : 'ghost'}
            aria-pressed={orientation === value}
            onClick={() => setOrientation(value)}
          >
            {['纵向', '横向', '双向'][index]}
          </Button>
        ))}
        <Button size="sm" variant="outline" className="ml-auto" onClick={() => setAll(!all)}>
          {all ? '仅看最近两项' : '显示全部'}
        </Button>
      </div>
      <ScrollArea
        key={orientation}
        orientation={orientation}
        className="max-h-44 rounded-xl border bg-card"
        viewportProps={{ tabIndex: 0, role: 'region', 'aria-label': '备份目录' }}
      >
        <ul className={horizontal ? 'flex divide-x' : 'divide-y'}>
          {folders.slice(0, all ? folders.length : 2).map((folder, index) => (
            <li
              key={folder}
              className={horizontal ? 'w-32 space-y-2 p-4' : 'flex items-center justify-between gap-4 px-4 py-3'}
            >
              <span>{folder}</span>
              {orientation === 'both' && <span className="w-80 text-muted-foreground">备份目录 · {folder}</span>}
              <span className="block text-xs whitespace-nowrap text-muted-foreground">{index + 1} 小时前</span>
            </li>
          ))}
        </ul>
      </ScrollArea>
    </section>
  )
}
