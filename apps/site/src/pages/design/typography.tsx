import { useState } from 'react'
import { RotateCcw } from 'lucide-react'
import { Button } from '@umbrae-lab/ui/components/button'
import { CopyButton } from '@umbrae-lab/ui/components/copy-button'
import { Input } from '@umbrae-lab/ui/components/input'
import { Label } from '@umbrae-lab/ui/components/label'

const sizes = [
  ['text-4xl', 36, 40, '宽屏插件标题'],
  ['text-3xl', 30, 36, '文档页标题'],
  ['text-2xl', 24, 32, '登录页标题'],
  ['text-xl', 20, 28, '章节标题'],
  ['text-lg', 18, 28, '对话框标题'],
  ['text-base', 16, 24, '正文'],
  ['text-sm', 14, 20, '控件与表单说明'],
  ['text-xs', 12, 16, '徽标与辅助信息'],
] as const

const sample = '海边日记 Umi UI'

export function Scale() {
  const [text, setText] = useState(sample)
  return (
    <>
      <p>
        组件沿用 Tailwind 的字号与默认行高。每行依次标注字号和行高，按根字号 16
        像素换算。替换示例文字可以检查中英文混排、换行和数字的辨识度。
      </p>
      <div className="overflow-hidden rounded-xl border">
        <div className="flex items-center gap-2 border-b border-separator bg-muted/40 p-4">
          <Label htmlFor="type-sample" className="hidden shrink-0 @lg:block">
            预览文字
          </Label>
          <Input
            className="bg-background"
            id="type-sample"
            aria-label="预览文字"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={sample}
          />
          <Button variant="ghost" size="icon" aria-label="重置文字" title="重置文字" onClick={() => setText(sample)}>
            <RotateCcw />
          </Button>
        </div>
        <div className="divide-y divide-separator px-4 @lg:px-6">
          {sizes.map(([size, px, leading, usage]) => (
            <div key={size} className="grid items-center gap-2 py-4 @min-[39rem]:grid-cols-[1fr_8rem_8rem]">
              <p className={size + ' min-w-0 wrap-anywhere'}>{text || sample}</p>
              <div className="flex flex-wrap items-center gap-x-4 @min-[39rem]:contents">
                <div className="grid justify-items-start">
                  <CopyButton label={'复制 ' + size} value={size}>
                    {size}
                  </CopyButton>
                  <span className="font-mono text-xs text-muted-foreground" title="字号与行高">
                    {px}px · {leading}px
                  </span>
                </div>
                <span className="text-sm text-muted-foreground">{usage}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}

const weights = [
  ['font-normal', 400, '正文'],
  ['font-medium', 500, '按钮与标签'],
  ['font-semibold', 600, '卡片与表单标题'],
  ['font-bold', 700, '文档页标题'],
] as const

export function Weights() {
  return (
    <>
      <p>
        组件继承应用的字体。文档站优先使用系统字体，中文回退字体包含苹方和微软雅黑。表单标题可使用{' '}
        <code>text-2xl font-semibold tracking-tight</code>，说明文字使用 <code>text-sm</code>。
      </p>
      <div className="grid grid-cols-2 gap-3 @min-[40rem]:grid-cols-4">
        {weights.map(([style, weight, role]) => (
          <div key={style} className="grid gap-2 rounded-xl border p-4">
            <span className={style + ' text-3xl'}>月 Aa</span>
            <span className="text-sm">{role}</span>
            <span className="font-mono text-xs text-muted-foreground">
              {weight} · {style.slice(5)}
            </span>
          </div>
        ))}
      </div>
    </>
  )
}

export function Reading() {
  return (
    <>
      <p>
        长段落使用 <code>leading-7</code> 留出 28
        像素行距。文件名和地址允许在任意字符间换行，操作按钮保持原有宽度。代码使用 <code>font-mono</code>
        ，连续变化的用量数字使用 <code>tabular-nums</code>。
      </p>
      <div className="grid gap-4 rounded-xl border p-5">
        <div className="flex items-center justify-between gap-2">
          <p className="min-w-0 font-semibold wrap-anywhere">LunaBox · 自动备份记录</p>
          <span className="shrink-0 text-sm tabular-nums">128.2 MB</span>
        </div>
        <p>系统在每天首次启动时检查本地存档。文件发生变化后，新版本会保存在云端，历史版本仍可从备份记录中查看。</p>
        <code className="text-sm wrap-anywhere text-muted-foreground">lunabox-2026-12-12T020000-backup.zip</code>
      </div>
    </>
  )
}
