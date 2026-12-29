## 新增

- 新增 React Native 组件库 `@umbrae-lab/ui-native`，沿用 Umi UI 冰月青蓝设计语言与 Tailwind CSS v4（Uniwind）语义令牌，提供 35 个覆盖基础、表单、布局、导航、反馈与浮层的组件，以及 `UmiNativeProvider`、`Portal`、相对定位与按压反馈原语。
- 文档站新增 Web / Native 平台切换、React Native 使用指南，以及带 19.5:9 iPhone 全屏预览框与源码展示的 35 个交互示例。
- 文档页面标题旁新增复制当前页面链接的快捷图标按钮。
- 发布流程支持 `@umbrae-lab/ui` 与 `@umbrae-lab/ui-native` 同版本同步构建与发布至 npm。

## 优化

- 统一文档站侧边栏的 Web / Native 紧凑切换栏并固定于品牌标识下方，精简首页顶栏、介绍文案与操作按钮。
- 调整文档页面描述文案与中英文标题基线对齐，使组件页与总览卡片排版更规整。
- 对齐 Native `Toast` 的圆角、图标外圈环形倒计时、折叠卡片堆叠与点击展开暂停体验至 Web 端表现。

## 修复

- 修复 Native 表单输入框（`Input`、`TextArea`、`SearchField`、`InputOTP`、`Field`、`Select`）在聚焦切换描边时导致的内部文本偏移。
- 修复 Native 浮层组件在跨 `Portal` 渲染时的上下文传递与手势点击穿透问题，确保对话框、抽屉、下拉选择与菜单交互正常。
- 修复 Native 路由下切换主题页与设计规范页时跳回 Web 路由的问题。
