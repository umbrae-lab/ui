# Umi UI Native

`@umbrae-lab/ui-native` 是基于 React Native、Reanimated、Gesture Handler 与 Tailwind CSS v4（Uniwind）的移动端组件库。组件支持按模块导入，包含 TypeScript 类型声明。

## 安装

在 React Native / Expo 项目中安装组件包与所需同伴依赖。

```sh
pnpm add @umbrae-lab/ui-native
pnpm add react-native-reanimated react-native-gesture-handler react-native-safe-area-context react-native-svg react-native-worklets uniwind tailwindcss
```

## 启用样式

在全局样式入口引入组件库样式表。

```css
@import 'tailwindcss';
@import 'uniwind';
@import '@umbrae-lab/ui-native/styles.css';
```

## 挂载 Provider 并使用组件

在应用根部挂载 `UmiNativeProvider`，按模块导入所需组件。

```tsx
import './global.css'
import { UmiNativeProvider } from '@umbrae-lab/ui-native/provider'
import { Button } from '@umbrae-lab/ui-native/components/button'
import { ToastProvider } from '@umbrae-lab/ui-native/components/toast'

export default function App() {
  return (
    <UmiNativeProvider>
      <ToastProvider>
        <Button variant="outline">保存设置</Button>
      </ToastProvider>
    </UmiNativeProvider>
  )
}
```

## 许可

MIT。
