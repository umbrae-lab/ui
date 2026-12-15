import { useEffect, useState } from 'react'
import { ArrowRightLeft } from 'lucide-react'
import { Button } from '@umbrae-lab/ui/components/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@umbrae-lab/ui/components/dialog'
import { Disclosure } from '@umbrae-lab/ui/components/disclosure'
import { Input } from '@umbrae-lab/ui/components/input'
import { Kbd } from '@umbrae-lab/ui/components/kbd'
import { Label } from '@umbrae-lab/ui/components/label'
import { Switch } from '@umbrae-lab/ui/components/switch'

export function States() {
  const [status, setStatus] = useState<'idle' | 'busy' | 'done'>('idle')
  useEffect(() => {
    if (status !== 'busy') return
    const timer = setTimeout(() => setStatus('done'), 1200)
    return () => clearTimeout(timer)
  }, [status])
  return (
    <>
      <p>
        悬停时，主按钮略微改变底色，纯图标按钮显示中性背景。原生按钮进入加载状态后显示进度图标并暂停接收点击，完成后恢复操作。
      </p>
      <div className="grid gap-4 rounded-xl border p-6">
        <div className="flex flex-wrap items-center gap-3">
          <Button loading={status === 'busy'} onClick={() => setStatus('busy')}>
            {status === 'busy' ? '保存中' : '模拟保存'}
          </Button>
          <Button variant="outline" disabled={status === 'busy'} onClick={() => setStatus('idle')}>
            重置
          </Button>
          <Button disabled>禁用</Button>
        </div>
        <p role="status" className="text-sm text-muted-foreground">
          {status === 'idle'
            ? '点击模拟保存，观察按钮状态变化。'
            : status === 'busy'
              ? '正在处理，请稍候。'
              : '保存完成，可以再次操作。'}
        </p>
      </div>
      <p>
        页面加载使用 LoadingState 时，指示图标延迟 300 毫秒显示，再用 150 毫秒淡入。短时间内完成的请求可以省去图标闪现。
      </p>
    </>
  )
}

const transitions = [
  ['duration-150', 150, '加载提示淡入'],
  ['duration-200', 200, '侧边栏折叠'],
  ['duration-300', 300, '侧滑面板退出'],
  ['duration-500', 500, '侧滑面板进入'],
] as const

export function Timing() {
  const [end, setEnd] = useState(false)
  const [reduce, setReduce] = useState(false)
  return (
    <>
      <p>
        小范围的反馈适合短过渡，侧滑面板移动的距离较长。示例用相同的位移比较共享组件中的四种时长，实际组件还会使用透明度、缩放或宽度变化。
      </p>
      <div className="grid gap-5 rounded-xl border p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button variant="outline" size="sm" onClick={() => setEnd(!end)}>
            <ArrowRightLeft />
            {end ? '返回起点' : '播放对比'}
          </Button>
          <Label>
            减少动效
            <Switch checked={reduce} onCheckedChange={setReduce} />
          </Label>
        </div>
        {transitions.map(([style, ms, label]) => (
          <div key={style} className="grid items-center gap-2 text-sm @lg:grid-cols-[9rem_1fr_5rem]">
            <span>{label}</span>
            <div className="rounded-full bg-muted p-1" aria-hidden="true">
              <div
                className={
                  'w-full motion-reduce:transition-none ' +
                  (reduce ? 'transition-none' : 'transition-transform ease-in-out ' + style)
                }
                style={{ transform: end ? 'translateX(calc(100% - 1rem))' : 'translateX(0)' }}
              >
                <div className="size-4 rounded-full bg-primary" />
              </div>
            </div>
            <span className="font-mono text-xs text-muted-foreground @lg:text-right">{ms} ms</span>
          </div>
        ))}
      </div>
      <p>
        上方演示遵循系统的减少动态效果设置，开关仅影响本示例。新增非必要动效时，使用 <code>motion-safe</code>{' '}
        限定动画，或用 <code>motion-reduce:transition-none</code> 保留最终状态。
      </p>
    </>
  )
}

export function Keyboard() {
  return (
    <>
      <p>
        按 <Kbd>Tab</Kbd> 依次访问输入框、按钮和折叠面板。用 <Kbd>Enter</Kbd> 打开对话框，按 <Kbd>Esc</Kbd>{' '}
        关闭并检查焦点是否返回触发按钮。
      </p>
      <div className="grid gap-5 rounded-xl border p-5">
        <div className="flex flex-wrap items-center gap-3">
          <Input aria-label="示例项目名称" className="max-w-xs" placeholder="输入项目名称" />
          <Dialog>
            <DialogTrigger asChild>
              <Button>打开对话框</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogTitle>键盘焦点示例</DialogTitle>
              <DialogDescription>焦点在对话框内部移动。按 Esc 或点击关闭返回原页面。</DialogDescription>
              <DialogClose asChild>
                <Button>关闭并返回</Button>
              </DialogClose>
            </DialogContent>
          </Dialog>
        </div>
        <Disclosure summary="查看焦点样式" className="text-sm">
          输入框和按钮在键盘聚焦时显示 3 像素焦点环。折叠面板触发器使用 2 像素焦点环，箭头通过旋转指示展开状态。
        </Disclosure>
      </div>
    </>
  )
}
