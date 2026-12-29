import { BookOpen, LayoutDashboard, LayoutGrid, Smartphone, SwatchBook } from 'lucide-react'

export const repositoryUrl = 'https://github.com/umbrae-lab/ui'

export const pages = [
  { name: '使用指南', url: '/guide', Icon: BookOpen },
  { name: '主题', url: '/theme', Icon: SwatchBook },
  { name: '组件总览', url: '/components', Icon: LayoutGrid },
  { name: '后台示例', url: '/admin-preview', Icon: LayoutDashboard },
]

export const nativePages = [
  { name: '快速开始', url: '/native/guide', Icon: Smartphone },
  { name: 'Native 组件', url: '/native/components', Icon: LayoutGrid },
  { name: '主题', url: '/native/theme', Icon: SwatchBook },
]
