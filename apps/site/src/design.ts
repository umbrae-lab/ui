import { Waves, Palette, PanelsTopLeft, Pointer, Type } from 'lucide-react'

export const brandPage = {
  id: 'brand',
  url: '/design/brand',
  name: '品牌',
  title: '品牌标识与产品字标',
  Icon: Waves,
  component: 'brand-logo',
  description: 'BrandLogo 将图标和名称组合成品牌标识。导航栏展示完整名称，侧栏折叠时只显示图标。',
} as const

export const designPages = [
  {
    id: 'colors',
    url: '/design/colors',
    name: '颜色',
    title: '品牌色阶与语义色',
    Icon: Palette,
    description: '用中性色区分界面层次，用青蓝色指示主要操作。切换右上角的明暗模式，检查文字与底色的组合。',
  },
  {
    id: 'typography',
    url: '/design/typography',
    name: '排版',
    title: '字体、字号与行高',
    Icon: Type,
    description: '用同一段中英文内容比较字号和字重，为页面标题、表单说明与数据选择合适的文字样式。',
  },
  {
    id: 'layout',
    url: '/design/layout',
    name: '布局与密度',
    title: '间距、尺寸与圆角',
    Icon: PanelsTopLeft,
    description: '从控件之间的距离到一整页的阅读宽度，按内容的关联程度分配空间。',
  },
  {
    id: 'motion',
    url: '/design/motion',
    name: '交互与动效',
    title: '状态、焦点与过渡',
    Icon: Pointer,
    description: '用即时反馈回应点击，用动效解释界面变化。操作完成后，让用户看清结果和下一步。',
  },
  brandPage,
] as const

export type DesignPage = (typeof designPages)[number]

export function searchDesign(query: string) {
  const term = query.trim().toLowerCase()
  const matches = designPages.filter((page) =>
    ('component' in page && page.component.includes(term)) ||
    ['设计规范', page.name, page.title, page.id, page.description, page.url].some((value) =>
      value.toLowerCase().includes(term),
    ),
  )
  return matches.sort((a, b) => Number(b.name === term) - Number(a.name === term))
}
