# @umbrae-lab/ui-native

Umi UI React Native 组件库，设计语言与 `@umbrae-lab/ui`（冰月青蓝 / Glacier Cerulean 与中性骨架）保持一致，交互、动画与定位能力参考 HeroUI Native，基于 `react-native-reanimated`、`react-native-gesture-handler`、`react-native-safe-area-context`、`react-native-svg` 与 Tailwind CSS v4（Uniwind）构建。

## 安装

```bash
pnpm add @umbrae-lab/ui-native
pnpm add react-native-reanimated react-native-gesture-handler react-native-safe-area-context react-native-svg react-native-worklets uniwind
```

## 快速开始

在应用入口包裹 `UmiNativeProvider`，并引入 `@umbrae-lab/ui-native/styles.css`：

```tsx
import { UmiNativeProvider } from '@umbrae-lab/ui-native/provider'
import { Button } from '@umbrae-lab/ui-native/components/button'

export function App() {
  return (
    <UmiNativeProvider>
      <Button>开始游玩</Button>
    </UmiNativeProvider>
  )
}
```
