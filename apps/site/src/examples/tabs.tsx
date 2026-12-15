import { useState } from 'react'
import { Archive, Cloud, Folder, HardDrive, History, Star, Trash2 } from 'lucide-react'
import { Label } from '@umbrae-lab/ui/components/label'
import { Switch } from '@umbrae-lab/ui/components/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@umbrae-lab/ui/components/tabs'

const folders = [
  { name: '全部', icon: Folder, count: 36, size: '8.6 GB' },
  { name: '最近使用', icon: History, count: 8, size: '1.2 GB' },
  { name: '收藏', icon: Star, count: 5, size: '820 MB' },
  { name: '本地文件', icon: HardDrive, count: 24, size: '6.4 GB' },
  { name: '云端备份', icon: Cloud, count: 12, size: '2.2 GB' },
  { name: '归档', icon: Archive, count: 3, size: '540 MB' },
  { name: '回收站', icon: Trash2, count: 2, size: '46 MB' },
]

export default function Demo() {
  const [vertical, setVertical] = useState(false)
  const [secondary, setSecondary] = useState(false)

  return (
    <div className="grid w-full max-w-md min-w-0 grid-cols-1 gap-5">
      <div className="flex flex-wrap gap-5">
        <Label>
          <Switch size="sm" checked={vertical} onCheckedChange={setVertical} />
          纵向布局
        </Label>
        <Label>
          <Switch size="sm" checked={secondary} onCheckedChange={setSecondary} />
          次要样式
        </Label>
      </div>
      <Tabs
        defaultValue="全部"
        orientation={vertical ? 'vertical' : 'horizontal'}
        variant={secondary ? 'secondary' : 'primary'}
        align={vertical ? 'start' : 'center'}
        className="gap-4"
      >
        <TabsList aria-label="文件分类" className={vertical ? 'max-h-44' : 'w-full'}>
          {folders.map(({ name, icon: Icon }) => (
            <TabsTrigger key={name} value={name}>
              <Icon />
              {name}
            </TabsTrigger>
          ))}
        </TabsList>
        {folders.map(({ name, count, size }) => (
          <TabsContent key={name} value={name} className="rounded-xl border p-4">
            <div className="text-sm text-muted-foreground">{name}</div>
            <div className="my-1 text-xl font-semibold tabular-nums">{size}</div>
            <div className="text-xs text-muted-foreground">共 {count} 个文件</div>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  )
}
