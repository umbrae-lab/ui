import { Disclosure } from '@umbrae-lab/ui/components/disclosure'

export default function Demo() {
  return (
    <Disclosure summary="查看版本详情" className="mt-16 w-full max-w-xs self-start">
      <p className="leading-6 text-muted-foreground">
        此版本新增了深色主题和键盘快捷键。前往设置即可切换主题或自定义快捷键。
      </p>
    </Disclosure>
  )
}
