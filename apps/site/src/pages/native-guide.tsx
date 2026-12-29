import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '@umbrae-lab/ui/components/button'
import { Code } from '@/code'
import { CopyPageLinkButton } from '@/copy-page-link'

const dependencyNotes = [
  [
    'react-native-reanimated',
    '驱动按压缩放、开关轨道插值、标签滑动指示器、折叠旋转与弹层淡入缩放等 60/120fps 动画。',
  ],
  [
    'react-native-worklets',
    'Reanimated v4 的 worklet 运行时伙伴依赖（Reanimated v3 项目可省略）。',
  ],
  [
    'react-native-gesture-handler',
    '提供 Slider 连续拖动、BottomSheet 下拉关闭与 Toast 滑动关闭等原生手势能力。',
  ],
  [
    'react-native-safe-area-context',
    '为 BottomSheet、Toast、Popover、Select 与 Menu 提供刘海屏与底部手势条安全区避让。',
  ],
  [
    'react-native-svg',
    '绘制复选框勾选、加载指示器、状态提示与箭头等内置矢量图标，无需额外图标库即可运行。',
  ],
  [
    'uniwind / tailwindcss',
    '在 React Native 中使用 Tailwind CSS v4 工具类与 Umi UI 冰月青蓝语义令牌。',
  ],
] as const

export function NativeGuide() {
  return (
    <article className="grid min-w-0 gap-5 leading-7 text-foreground/85">
      <div className="flex items-center justify-between gap-4">
        <h1 id="intro" className="text-3xl font-bold tracking-tight text-foreground">
          React Native 使用指南
        </h1>
        <CopyPageLinkButton />
      </div>
      <p className="text-muted-foreground">
        在 React Native / Expo 项目中引入 Umi UI Native，沿用与 Web 端一致的冰月青蓝设计语言与语义令牌。
      </p>
      <p className="mt-2">
        <code>@umbrae-lab/ui-native</code> 参考 HeroUI Native 的移动端组件形态与动画/定位体系，基于{' '}
        <code>react-native-reanimated</code>、<code>react-native-gesture-handler</code>、
        <code>react-native-safe-area-context</code> 与 Tailwind CSS v4（Uniwind）构建。
        <Link to="/native/design/colors" className="ml-1 text-primary underline">
          查看设计规范
        </Link>
      </p>

      <h2 id="install" className="mt-6 text-xl font-semibold text-foreground">
        安装组件库与依赖
      </h2>
      <p>安装组件库以及必需的动画、手势、安全区、SVG 与样式依赖：</p>
      <Code
        file="终端"
        text={`pnpm add @umbrae-lab/ui-native
pnpm add react-native-reanimated react-native-gesture-handler react-native-safe-area-context react-native-svg react-native-worklets uniwind tailwindcss`}
      />

      <h2 id="styles" className="mt-6 text-xl font-semibold text-foreground">
        启用 Tailwind v4 样式
      </h2>
      <p>在应用的全局样式入口引入组件库样式表，即可获得完整的冰月青蓝（Glacier Cerulean）色阶与明暗主题变量：</p>
      <Code
        file="global.css"
        text={`@import 'tailwindcss';
@import 'uniwind';
@import '@umbrae-lab/ui-native/styles.css';`}
      />

      <h2 id="provider" className="mt-6 text-xl font-semibold text-foreground">
        挂载 UmiNativeProvider
      </h2>
      <p>
        在应用根部包裹 <code>UmiNativeProvider</code>。它会自动装配{' '}
        <code>GestureHandlerRootView</code>、<code>SafeAreaProvider</code>、<code>PortalHost</code>{' '}
        以及明暗主题令牌上下文，并同步尊重系统的「减少动态效果」设置。
      </p>
      <Code
        file="App.tsx"
        text={`import './global.css'
import { UmiNativeProvider } from '@umbrae-lab/ui-native/provider'
import { ToastProvider } from '@umbrae-lab/ui-native/components/toast'

export default function App() {
  return (
    <UmiNativeProvider>
      <ToastProvider>{/* 应用路由与页面 */}</ToastProvider>
    </UmiNativeProvider>
  )
}`}
      />

      <h2 id="usage" className="mt-6 text-xl font-semibold text-foreground">
        按文件导入组件
      </h2>
      <p>支持按子路径导入单个组件，减小打包体积，也支持从包根统一导入：</p>
      <Code
        file="GameCard.tsx"
        text={`import { View } from 'react-native'
import { Badge } from '@umbrae-lab/ui-native/components/badge'
import { Button } from '@umbrae-lab/ui-native/components/button'
import { Card, CardBody, CardDescription, CardFooter, CardHeader, CardTitle } from '@umbrae-lab/ui-native/components/card'

export function GameCard() {
  return (
    <Card>
      <CardHeader>
        <View className="flex-row items-center justify-between">
          <CardTitle>ATRI -My Dear Moments-</CardTitle>
          <Badge variant="soft">在玩</Badge>
        </View>
        <CardDescription>已游玩 12 小时 36 分 · 云存档已同步</CardDescription>
      </CardHeader>
      <CardBody>
        <Button fullWidth>继续游玩</Button>
      </CardBody>
      <CardFooter className="justify-end">
        <Button size="sm" variant="ghost">启动设置</Button>
      </CardFooter>
    </Card>
  )
}`}
      />
      <Button asChild className="w-fit">
        <Link to="/native/components">
          浏览 Native 组件
          <ArrowRight />
        </Link>
      </Button>

      <h2 id="architecture" className="mt-6 text-xl font-semibold text-foreground">
        动画与定位依赖说明
      </h2>
      <p>
        所有浮层组件（Dialog、BottomSheet、Popover、Select、Menu、Toast）均通过内置的{' '}
        <code>Portal</code> 挂载到根层，并通过 <code>useRelativePosition</code>{' '}
        结合安全区自动完成触发器测量、侧边翻转与屏幕边界夹紧。
      </p>
      <dl className="divide-y divide-separator overflow-hidden rounded-xl border px-4 text-sm">
        {dependencyNotes.map(([pkg, note]) => (
          <div key={pkg} className="grid gap-2 py-4 lg:grid-cols-[15rem_1fr]">
            <dt className="font-mono font-medium text-primary">{pkg}</dt>
            <dd>{note}</dd>
          </div>
        ))}
      </dl>
    </article>
  )
}
