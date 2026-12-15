import { useState } from 'react'
import { Link } from 'react-router'
import { Button } from '@umbrae-lab/ui/components/button'
import { CopyButton } from '@umbrae-lab/ui/components/copy-button'
import { Input } from '@umbrae-lab/ui/components/input'
import { Label } from '@umbrae-lab/ui/components/label'
import { Tabs, TabsList, TabsTrigger } from '@umbrae-lab/ui/components/tabs'

const controls = [
  { size: 'sm', height: 32, usage: '列表操作' },
  { size: 'default', height: 36, usage: '常规表单' },
  { size: 'lg', height: 40, usage: '主要操作' },
] as const

export function Density() {
  const [compact, setCompact] = useState(false)
  return (
    <>
      <p>
        常规表单的输入框和默认按钮高度相同。列表里的附加操作可以用小号按钮。以下数值按根字号 16
        像素换算，图标按钮沿用相同的高度和宽度。
      </p>
      <div className="flex flex-wrap items-end justify-evenly gap-6 rounded-xl border p-6">
        {controls.map(({ size, height, usage }) => (
          <div key={size} className="grid justify-items-center gap-2">
            <Button asChild size={size}>
              <Link to="/components/button">查看按钮</Link>
            </Button>
            <span className="text-sm">{usage}</span>
            <span className="font-mono text-xs text-muted-foreground">
              {size} · {height}px
            </span>
          </div>
        ))}
      </div>
      <p>同一组内容可以通过局部间距调节密度。切换示例比较两种排布，输入框始终使用组件默认高度。</p>
      <div className="grid gap-5 rounded-xl border bg-muted/30 p-4 @lg:p-6">
        <Tabs value={compact ? 'compact' : 'normal'} onValueChange={(value) => setCompact(value === 'compact')}>
          <TabsList aria-label="表单间距">
            <TabsTrigger value="normal">常规间距</TabsTrigger>
            <TabsTrigger value="compact">紧凑间距</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className={'grid rounded-xl border bg-card shadow-sm ' + (compact ? 'gap-3 p-3' : 'gap-6 p-6')}>
          <div className={compact ? 'grid gap-1' : 'grid gap-2'}>
            <Label htmlFor="project">项目名称</Label>
            <Input id="project" defaultValue="LunaBox" />
          </div>
          <div className={compact ? 'grid gap-1' : 'grid gap-2'}>
            <Label htmlFor="notes">备注</Label>
            <Input id="notes" placeholder="添加说明" />
          </div>
        </div>
        <code className="text-xs text-muted-foreground">{compact ? 'gap-3 p-3' : 'gap-6 p-6'}</code>
      </div>
    </>
  )
}

const spaces = [
  ['gap-1', 4, '图标与短标签'],
  ['gap-2', 8, '字段标签与输入框'],
  ['gap-3', 12, '头像与用户信息'],
  ['gap-4', 16, '对话框内容'],
  ['gap-6', 24, '卡片内容分组'],
  ['gap-8', 32, '页面分区'],
] as const

export function Spacing() {
  return (
    <>
      <p>
        用较小的距离连接相关内容，较大的距离分隔任务。共享组件中的 Field 使用 8 像素间距，Card 默认分组间距为 24
        像素。蓝色条展示实际距离。
      </p>
      <div className="divide-y divide-separator rounded-xl border px-4">
        {spaces.map(([value, px, label]) => (
          <div
            key={value}
            className="grid grid-cols-[4.5rem_2rem_3rem_1fr] items-center gap-2 py-3 text-sm @lg:grid-cols-[7rem_4rem_5rem_1fr]"
          >
            <CopyButton label={'复制 ' + value} value={value}>
              {value}
            </CopyButton>
            <span className="h-5 rounded-xs bg-primary" style={{ width: px / 16 + 'rem' }} />
            <span className="font-mono text-xs text-muted-foreground">{px}px</span>
            <span>{label}</span>
          </div>
        ))}
      </div>
    </>
  )
}

const corners = [
  ['rounded-sm', 8],
  ['rounded-md', 12],
  ['rounded-lg', 16],
  ['rounded-xl', 20],
  ['rounded-2xl', 24],
] as const

export function Shape() {
  return (
    <>
      <p>
        基础圆角 <code>--radius</code> 默认为 1rem。输入框使用 md，卡片和对话框使用 2xl。
        按钮同样使用 2xl，默认高度为 36 像素时，实际圆角为 18 像素，呈胶囊形。图形随
        <Link to="/theme" className="text-primary underline">
          主题设置
        </Link>
        变化，标注保留默认值。
      </p>
      <div className="grid grid-cols-2 gap-4 rounded-xl border p-5 @lg:grid-cols-5">
        {corners.map(([style, px]) => (
          <div key={style} className="grid justify-items-center gap-2">
            <div className={style + ' size-16 border border-primary-border bg-primary-soft'} />
            <code className="text-xs">{style}</code>
            <span className="text-xs text-muted-foreground">{px}px</span>
          </div>
        ))}
      </div>
      <p>
        卡片通过边框和轻阴影区分内容。浮层覆盖原有页面时，用更深的阴影表现层次。切换深色主题时也要检查边框能否清楚区分相邻区域。
      </p>
      <div className="grid gap-5 rounded-xl border bg-muted/40 p-6 @lg:grid-cols-3">
        {[
          ['shadow-sm', '卡片'],
          ['shadow-md', '下拉菜单'],
          ['shadow-lg', '对话框'],
        ].map(([style, label]) => (
          <div key={style} className={style + ' grid gap-1 rounded-lg border bg-card p-4 text-center text-sm'}>
            {label}
            <code className="text-xs text-muted-foreground">{style}</code>
          </div>
        ))}
      </div>
    </>
  )
}

export function Containers() {
  return (
    <>
      <p>单项任务使用较窄的表单，浏览和比较多条记录时给列表留出更多空间。以下横条按最大宽度等比缩放。</p>
      <div className="grid gap-5 rounded-xl border p-5">
        {(
          [
            ['登录表单', 24],
            ['文档正文', 52],
            ['用户平台', 72],
          ] as const
        ).map(([name, width]) => (
          <div key={name}>
            <div className="mb-2 flex justify-between text-sm">
              {name}
              <code>{width}rem</code>
            </div>
            <div className="h-3 rounded-sm bg-primary-soft">
              <div className="h-full rounded-sm bg-primary" style={{ width: (width / 72) * 100 + '%' }} />
            </div>
          </div>
        ))}
      </div>
      <p>
        文档站在 48rem 以下将左侧目录放入抽屉，从 80rem
        起显示右侧章节索引。正文中的示例按容器宽度调整列数，侧栏折叠后也能利用新增空间。
      </p>
    </>
  )
}
