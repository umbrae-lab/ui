# Umi UI

`@umbrae-lab/ui` 是基于 React 19、Radix UI 和 Tailwind CSS v4 的组件库。组件按模块导入，包含 TypeScript 类型声明。

## 使用 Vite

在 React 项目中安装组件包和 Tailwind CSS 插件。

```sh
pnpm add @umbrae-lab/ui
pnpm add -D tailwindcss@^4.3.5 @tailwindcss/vite@^4.3.5
```

在 `vite.config.ts` 中启用插件。

```ts
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
})
```

在应用入口引入一次样式。样式表包含 Tailwind CSS 入口、组件扫描配置和主题变量。

```tsx
import '@umbrae-lab/ui/styles.css'
import { Button } from '@umbrae-lab/ui/components/button'

export default function App() {
  return <Button variant="outline">保存设置</Button>
}
```

在根元素上切换 `dark` 类即可控制深色模式。要跟随系统主题，在应用启动时调用 `@umbrae-lab/ui/lib/color-scheme` 导出的 `followSystemColorScheme()`。

## 许可

MIT。源自 shadcn/ui 的代码保留 [shadcn/ui 许可声明](LICENSE.shadcn.md)。
