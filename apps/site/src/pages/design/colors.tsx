import { useState } from 'react'
import { Link } from 'react-router'
import { CopyButton } from '@umbrae-lab/ui/components/copy-button'
import { FormAlert } from '@umbrae-lab/ui/components/form-alert'
import { Separator } from '@umbrae-lab/ui/components/separator'
import DialogDemo from '@/examples/dialog'
import DropdownMenuDemo from '@/examples/dropdown-menu'
import SheetDemo from '@/examples/sheet'

const steps = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950]

export function BrandScale() {
  const [step, setStep] = useState(600)
  const token = '--brand-' + step
  return (
    <div className="rounded-xl border p-4 @lg:p-6">
      <div className="grid grid-cols-6 gap-1 @min-[30rem]:grid-cols-11">
        {steps.map((n) => (
          <button
            type="button"
            key={n}
            onClick={() => setStep(n)}
            aria-pressed={n === step}
            aria-label={'色阶 ' + n}
            className="group grid gap-2 py-1 font-mono text-xs aria-pressed:font-bold"
          >
            <span
              className="h-16 rounded-md group-aria-pressed:ring-2 group-aria-pressed:ring-foreground group-aria-pressed:ring-offset-2 group-aria-pressed:ring-offset-background"
              style={{ background: 'var(--brand-' + n + ')' }}
            />
            {n}
          </button>
        ))}
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-separator pt-4">
        <CopyButton value={'var(' + token + ')'} label="复制色阶变量">
          {token}
        </CopyButton>
        <code className="text-sm text-muted-foreground">
          {getComputedStyle(document.documentElement).getPropertyValue(token).trim()}
        </code>
      </div>
    </div>
  )
}

export function Brand() {
  return (
    <>
      <p>
        默认主题在浅色模式下使用 600 作为主色，在深色模式下使用
        400。色阶本身保持一致。选择任意色块可以查看色值并复制变量。
      </p>
      <BrandScale />
      <p>
        业务组件优先使用 <code>bg-primary</code> 和 <code>text-primary-foreground</code>。在
        <Link className="text-primary underline" to="/theme">
          主题页
        </Link>
        更换主色后，语义颜色随之变化，冰月青蓝色阶保留原值。
      </p>
    </>
  )
}

const surfaces = [
  ['background', 'foreground', '页面正文'],
  ['card', 'card-foreground', '卡片内容'],
  ['popover', 'popover-foreground', '浮层内容'],
  ['muted', 'muted-foreground', '辅助说明'],
  ['accent', 'accent-foreground', '菜单悬停'],
]

export function Surfaces() {
  return (
    <>
      <p>
        页面和卡片在浅色模式下都使用白底，卡片靠边框与轻阴影划分区域。深色模式下，卡片底色比页面略亮。菜单和纯图标按钮的悬停状态使用中性背景。
      </p>
      <div className="grid grid-cols-2 gap-3 @min-[40rem]:grid-cols-5">
        {surfaces.map(([bg, fg, label]) => (
          <div
            key={bg}
            className="flex flex-col justify-between gap-6 rounded-lg border p-3"
            style={{ background: 'var(--' + bg + ')', color: 'var(--' + fg + ')' }}
          >
            <span className="text-sm">{label}</span>
            <code className="text-xs">--{bg}</code>
          </div>
        ))}
      </div>
      <p>
        对话框、侧滑面板和下拉菜单共用 <code>--popover</code> 与 <code>--popover-foreground</code>。
        深色模式下，浮层和卡片使用相同的底色，阴影与遮罩用来区分前后关系。
      </p>
      <div className="flex flex-wrap items-center gap-3 rounded-xl border bg-muted/30 p-5">
        <DialogDemo />
        <SheetDemo />
        <DropdownMenuDemo />
      </div>
    </>
  )
}

export function Boundaries() {
  return (
    <>
      <p>
        容器外框使用 <code>border</code>。列表内部使用较淡的 <code>divide-separator</code>，单条分隔线使用{' '}
        <Link to="/components/separator" className="text-primary underline">
          Separator
        </Link>
        。
      </p>
      <div className="grid gap-4 rounded-xl border bg-card p-5">
        <div className="grid grid-cols-[1fr_auto] items-center gap-3">
          <div>
            <p className="text-sm font-medium">容器边框</p>
            <CopyButton label="复制边框变量" value="var(--border)">
              --border
            </CopyButton>
          </div>
          <span className="h-px w-20 bg-border @sm:w-48" />
        </div>
        <Separator />
        <div className="grid grid-cols-[1fr_auto] items-center gap-3">
          <div>
            <p className="text-sm font-medium">内容分隔线</p>
            <CopyButton label="复制分隔线变量" value="var(--separator)">
              --separator
            </CopyButton>
          </div>
          <span className="h-px w-20 bg-separator @sm:w-48" />
        </div>
      </div>
    </>
  )
}

const hoverPairs = [
  ['primary', '主操作', 'primary-foreground', 'bg-primary hover:bg-primary-hover'],
  ['primary-soft', '柔和强调', 'primary-soft-foreground', 'bg-primary-soft hover:bg-primary-soft-hover'],
  ['destructive', '危险操作', 'destructive-foreground', 'bg-destructive hover:bg-destructive-hover'],
]

export function HoverColors() {
  return (
    <>
      <p>
        实心按钮的悬停色向正文色偏移，浅色模式下加深，深色模式下提亮。链接徽标和市场列表在悬停时使用较淡的品牌底色。将光标移到“默认”色块上可与右侧比较。
      </p>
      <div className="divide-y divide-separator rounded-xl border px-4 @lg:px-6">
        {hoverPairs.map(([role, label, foreground, classes]) => (
          <div key={role} className="grid items-center gap-3 py-4 @min-[42rem]:grid-cols-[15rem_1fr]">
            <div className="grid justify-items-start">
              <span className="text-sm font-medium">{label}</span>
              <CopyButton label={'复制 --' + role + '-hover'} value={'var(--' + role + '-hover)'}>
                --{role}-hover
              </CopyButton>
            </div>
            <div
              className="grid grid-cols-2 gap-3 text-center text-sm font-medium"
              style={{ color: 'var(--' + foreground + ')' }}
            >
              <span className={'rounded-md py-3 transition-colors ' + classes}>默认</span>
              <span className="rounded-md py-3" style={{ background: 'var(--' + role + '-hover)' }}>
                悬停
              </span>
            </div>
          </div>
        ))}
      </div>
    </>
  )
}

const roles = [
  ['primary', '主操作', '保存设置'],
  ['success', '成功', '备份完成'],
  ['warning', '警告', '空间紧张'],
  ['destructive', '错误', '同步失败'],
]

export function Roles() {
  return (
    <>
      <p>
        每种语义色都有实心和柔和两组配色。实心底使用对应的前景色，柔和底适合较大面积的提示。点击变量名复制 CSS 引用。
      </p>
      <div className="divide-y divide-separator rounded-xl border px-4 @lg:px-6">
        {roles.map(([role, label, sample]) => (
          <div key={role} className="grid gap-3 py-5 @min-[44rem]:grid-cols-[5rem_1fr_1fr]">
            <span className="font-medium">{label}</span>
            {['', '-soft'].map((suffix) => {
              const bg = '--' + role + suffix
              const fg = bg + '-foreground'
              return (
                <div key={bg} className="grid min-w-0 justify-items-start">
                  <div
                    className="mb-2 w-full rounded-lg py-3 text-center text-sm font-medium"
                    style={{ background: 'var(' + bg + ')', color: 'var(' + fg + ')' }}
                  >
                    {sample}
                  </div>
                  {[bg, fg].map((token) => (
                    <div key={token} className="flex w-full items-center justify-between gap-1">
                      <code className="text-xs break-all text-muted-foreground">{token}</code>
                      <CopyButton label={'复制 ' + token} value={'var(' + token + ')'} />
                    </div>
                  ))}
                </div>
              )
            })}
          </div>
        ))}
      </div>
    </>
  )
}

export function Feedback() {
  return (
    <>
      <p>
        用文字说明结果，用图标帮助识别状态。空间紧张时说明剩余容量，操作失败时给出重试条件。以下示例使用{' '}
        <Link to="/components/form-alert" className="text-primary underline">
          FormAlert
        </Link>
        。
      </p>
      <FormAlert variant="success" title="备份完成" description="本次保存了 12 个文件。" />
      <FormAlert variant="warning" title="剩余空间 2 GB" description="下次备份前建议清理旧版本。" />
      <FormAlert variant="destructive" title="同步失败" description="请检查网络连接后重试。" />
    </>
  )
}
