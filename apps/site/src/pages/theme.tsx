import { Link } from 'react-router'
import { Check, RotateCcw } from 'lucide-react'
import { Badge } from '@umbrae-lab/ui/components/badge'
import { Button } from '@umbrae-lab/ui/components/button'
import { Card } from '@umbrae-lab/ui/components/card'
import { CopyButton } from '@umbrae-lab/ui/components/copy-button'
import { Input } from '@umbrae-lab/ui/components/input'
import { Label } from '@umbrae-lab/ui/components/label'
import { Switch } from '@umbrae-lab/ui/components/switch'
import { BrandScale } from './design/colors'
import { Code } from '@/code'
import { CopyPageLinkButton } from '@/copy-page-link'
import { defaults, hues, themeCss, type ThemeProps } from '@/theme'

const tokens = [
  'primary',
  'primary-hover',
  'primary-soft',
  'primary-soft-hover',
  'background',
  'foreground',
  'card',
  'popover',
  'popover-foreground',
  'muted',
  'border',
  'separator',
  'ring',
  'success',
  'warning',
  'destructive',
  'destructive-hover',
  'accent',
]

export function Theme({ theme, update }: ThemeProps) {
  const css = themeCss(theme)
  return (
    <article className="@container grid min-w-0 gap-6">
      <div className="flex items-center justify-between gap-4">
        <h1 id="intro" className="text-3xl font-bold">
          主题
        </h1>
        <CopyPageLinkButton />
      </div>
      <p className="text-muted-foreground">调整主色和基础圆角，在本站各页面查看效果。刷新页面恢复组件库默认值。</p>
      <div className="grid gap-6 rounded-2xl border p-5 @min-[36rem]:grid-cols-2 @min-[36rem]:p-7">
        <div className="grid content-center gap-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">主色 · {hues.find((entry) => entry.hue === theme.hue)?.name}</h2>
            <Button variant="ghost" size="sm" disabled={!css} onClick={() => update(defaults)}>
              <RotateCcw />
              重置
            </Button>
          </div>
          <div className="flex gap-3">
            {hues.map(({ name, hue }) => (
              <button
                type="button"
                key={hue}
                aria-label={name}
                aria-pressed={theme.hue === hue}
                title={name}
                className="grid size-8 place-items-center rounded-full text-white aria-pressed:ring-2 aria-pressed:ring-ring aria-pressed:ring-offset-2 aria-pressed:ring-offset-background"
                style={{ background: hue ? 'oklch(0.52 0.15 ' + hue + ')' : 'var(--brand-600)' }}
                onClick={() => update({ ...theme, hue })}
              >
                {theme.hue === hue && <Check size={16} />}
              </button>
            ))}
          </div>
          <Label htmlFor="radius" className="mt-3">
            基础圆角 · {theme.radius} px
          </Label>
          <input
            id="radius"
            className="w-full cursor-pointer accent-primary"
            type="range"
            min={4}
            max={24}
            value={theme.radius}
            onChange={(e) => update({ ...theme, radius: e.target.valueAsNumber })}
          />
        </div>
        <Card className="gap-4 p-5">
          <div className="flex items-center justify-between font-semibold">
            示例项目<Badge variant="soft">预览</Badge>
          </div>
          <Input defaultValue="Umi UI" aria-label="项目名称" />
          <Label className="justify-between">
            自动同步
            <Switch defaultChecked />
          </Label>
          <Button variant="default" asChild>
            <Link to="/components">查看全部组件</Link>
          </Button>
        </Card>
      </div>
      {css && <Code file="在 @umbrae-lab/ui 样式之后引入 · theme.css" text={css} />}
      <h2 id="brand" className="mt-4 text-xl font-semibold">
        品牌色阶
      </h2>
      <BrandScale />
      <h2 id="colors" className="mt-4 text-xl font-semibold">
        语义颜色
      </h2>
      <div className="grid gap-3 @min-[33rem]:grid-cols-2 @min-[48rem]:grid-cols-3">
        {tokens.map((token) => (
          <div key={token} className="flex min-w-0 items-center gap-2 rounded-xl border p-3">
            <span className="size-9 shrink-0 rounded-md border" style={{ background: 'var(--' + token + ')' }} />
            <code className="flex-1 text-xs break-all">--{token}</code>
            <CopyButton label={'复制变量 ' + token} value={'var(--' + token + ')'} />
          </div>
        ))}
      </div>
    </article>
  )
}
