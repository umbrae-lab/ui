# Umi UI

Umi UI 是 Umbrae Lab 维护的 React 组件库，基于 Radix UI 和 Tailwind CSS v4。Umi 取自日语「海」的读音「うみ」。

[组件库](packages/ui) 提供表单控件、数据表格、后台布局和主题样式。[文档站](apps/site) 包含交互示例、组件源码和主题编辑器，演示数据来自本地。

## 本地开发

使用 Node.js 24 和 pnpm 11.29.0，在仓库根目录执行以下命令。

```sh
pnpm install --frozen-lockfile
pnpm dev
```

打开 [Umi UI 文档站](http://localhost:7222/)。站点使用哈希路由，Vite 从工作区加载组件源码。

## 添加组件

在 [components](packages/ui/src/components) 中创建组件，在 [examples](apps/site/src/examples) 中提供同名的交互示例。将组件登记到[组件目录](apps/site/src/catalog.ts) 或[设计规范](apps/site/src/design.ts) 中的一处。文档站自动读取这两份源码。

组件行为测试位于 [packages/ui/tests](packages/ui/tests)，文档覆盖测试位于 [apps/site/tests](apps/site/tests)。

## 检查和构建

```sh
pnpm typecheck
pnpm lint
pnpm test
pnpm build
pnpm preview
```

构建产物分别位于 `packages/ui/dist` 和 `apps/site/dist`。执行 `pnpm preview` 后，访问[生产构建预览](http://localhost:4177/)。

## 在其他项目中试用

在仓库根目录生成本地组件包。

```sh
pnpm --filter @umbrae-lab/ui pack --pack-destination "$PWD"
```

在使用 React 19 的项目中执行 `pnpm add /path/to/umbrae-lab-ui-0.1.0.tgz`，将文件名替换为实际生成的压缩包。详见[组件库使用指南](packages/ui/README.md)。

## 许可

项目代码采用 [MIT 许可证](LICENSE)。源自 shadcn/ui 的代码保留[原许可声明](packages/ui/LICENSE.shadcn.md)。
