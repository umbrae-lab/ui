import { ScrollShadow } from '@umbrae-lab/ui/components/scroll-shadow'

const backups = ['照片图库', '项目文档', '录音与访谈', '设计稿', '旅行视频', '个人笔记', '电子书', '桌面文件']

export default function Demo() {
  return (
    <section className="w-full max-w-sm rounded-xl bg-muted p-1">
      <h3 className="px-4 py-2 text-sm font-medium text-muted-foreground">最近备份</h3>
      <ScrollShadow expandable className="overflow-hidden rounded-lg bg-card">
        <ul className="divide-y divide-separator">
          {backups.map((name, index) => (
            <li key={name} className="flex justify-between px-4 py-3">
              {name}
              <span className="text-muted-foreground">{index + 1} 小时前</span>
            </li>
          ))}
        </ul>
      </ScrollShadow>
    </section>
  )
}
