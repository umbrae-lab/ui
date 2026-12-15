# Umi UI

[English](README.md) · **简体中文**

Umi UI 是 Umbrae Lab 维护的 React 组件库，基于 Radix UI 和 Tailwind CSS v4。Umi 取自日语「海」的读音「うみ」。

## 本地开发

使用 Node.js 24 和 pnpm 11.29.0，在仓库根目录执行以下命令。

```sh
pnpm install --frozen-lockfile
pnpm dev
```

打开 [Umi UI 文档站](http://localhost:7222/)。站点使用哈希路由，Vite 从工作区加载组件源码。

## 添加组件

在 [components](packages/ui/src/components) 中创建组件，在 [examples](apps/site/src/examples) 中提供同名的交互示例。将组件登记到[组件目录](apps/site/src/catalog.ts) 或[设计规范](apps/site/src/design.ts) 中的一处。文档站自动读取这两份源码。

## 检查和构建

```sh
pnpm typecheck
pnpm lint
pnpm test
pnpm build
pnpm preview
```

## 许可

项目代码采用 [MIT 许可证](LICENSE)。源自 shadcn/ui 的代码保留[原许可声明](packages/ui/LICENSE.shadcn.md)。
