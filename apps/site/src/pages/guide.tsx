import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '@umbrae-lab/ui/components/button'
import { Code } from '@/code'
import { catalog } from '@/catalog'

const adminPatterns = [
  ['布局与导航', ['dashboard-layout', 'sidebar'], '页面提供导航、用户菜单和路由。'],
  ['表格与分页', ['table-panel', 'data-table', 'pagination'], '应用维护查询、页码和每页条数。'],
  ['详情抽屉', ['sheet', 'descriptions'], '抽屉内展示详情与分组字段。'],
  ['表单与选择器', ['field', 'combobox', 'tag-input'], '用 React Hook Form 管理字段，Zod 负责校验。'],
  ['数字输入与单选', ['number-input', 'radio-group'], '绑定数值与互斥选项。'],
  ['拖放上传', ['dropzone'], '本地选择文件后，由应用提交。'],
  ['操作确认', ['dialog', 'confirm-dialog', 'popconfirm'], '等待异步操作完成，失败时保留提示。'],
  ['消息提示', ['toast'], '在应用根部挂载一次 ToastProvider。'],
  ['统计与图表', ['statistic', 'chart'], '用单组折线展示趋势，用环形图展示占比。'],
] as const

export function Guide() {
  return (
    <article className="grid min-w-0 gap-5 leading-7 text-foreground/85">
      <h1 id="intro" className="text-3xl font-bold tracking-tight text-foreground">
        使用指南
      </h1>
      <p className="text-muted-foreground">在 React 19 项目中引入 Umi UI，配置主题并使用共享组件。</p>
      <p className="mt-3">
        Umi UI 的基础组件采用 shadcn/ui 的 New York 风格，Radix UI
        提供弹窗和表单控件等交互，Tailwind CSS v4 负责样式。
        <Link to="/design/colors" className="text-primary underline">
          查看设计规范
        </Link>
      </p>
      <h2 id="install" className="mt-6 text-xl font-semibold text-foreground">
        在工作区中使用
      </h2>
      <p>
        组件库位于 <code>packages/ui</code>，由应用的 Vite 编译源码。在应用目录执行以下命令。
      </p>
      <Code
        file="终端"
        text={`pnpm add '@umbrae-lab/ui@workspace:*'
pnpm add -D tailwindcss@catalog: @tailwindcss/vite@catalog:`}
      />
      <h2 id="styles" className="mt-6 text-xl font-semibold text-foreground">
        启用样式
      </h2>
      <p>在 Vite 插件列表中加入 Tailwind CSS。组件库的样式入口会扫描共享组件源码，生成所需样式。</p>
      <Code
        file="vite.config.ts"
        text={`import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
})`}
      />
      <Code
        file="src/main.tsx"
        text={`import '@umbrae-lab/ui/styles.css'
import { followSystemColorScheme } from '@umbrae-lab/ui/lib/color-scheme'

followSystemColorScheme()`}
      />
      <h2 id="usage" className="mt-6 text-xl font-semibold text-foreground">
        按文件导入组件
      </h2>
      <Code
        file="src/App.tsx"
        text={`import { Button } from '@umbrae-lab/ui/components/button'

export default function App() {
  return <Button variant="outline">保存设置</Button>
}`}
      />
      <p>
        主题颜色和圆角由 <code className="break-all">packages/ui/src/styles/globals.css</code> 管理。前往
        <Link to="/theme" className="text-primary underline">
          主题页
        </Link>
        试调变量，或在组件详情中查看示例与源码。
      </p>
      <Button asChild className="w-fit">
        <Link to="/components">
          浏览组件
          <ArrowRight />
        </Link>
      </Button>
      <h2 id="admin" className="mt-6 text-xl font-semibold text-foreground">
        后台组件选用
      </h2>
      <p>
        示例使用本地数据，展示如何组合 DashboardLayout、Sidebar 和 DataTable。应用负责请求数据和管理分页状态。
      </p>
      <Button asChild className="w-fit" variant="outline">
        <Link to="/admin-preview">
          打开后台示例
          <ArrowRight />
        </Link>
      </Button>
      <dl className="divide-y divide-separator overflow-hidden rounded-xl border px-4 text-sm">
        {adminPatterns.map(([source, ids, note]) => (
          <div key={source} className="grid gap-2 py-4 lg:grid-cols-[11rem_1fr]">
            <dt className="font-medium text-foreground">{source}</dt>
            <dd className="grid gap-1.5">
              <div className="flex flex-wrap gap-x-3 gap-y-1">
                {ids.map((id) => {
                  const component = catalog.find((entry) => entry.id === id)
                  return (
                    component && (
                      <Link key={id} className="font-mono text-primary hover:underline" to={component.url}>
                        {component.name}
                      </Link>
                    )
                  )
                })}
              </div>
              <p>{note}</p>
            </dd>
          </div>
        ))}
      </dl>
      <p>
        数据表格默认在本地对整组记录排序后分页。审计日志等服务端分页列表需传入当前页记录与 <code>pagination.total</code>
        。此时列比较函数仅对当前页生效，跨页排序由数据接口负责。
      </p>
    </article>
  )
}
