import type { ComponentType } from 'react'
import type { Section } from '@/page-outline'
import type { DesignPage } from '@/design'
import { Brand, Surfaces, Boundaries, Roles, HoverColors, Feedback } from './colors'
import { Scale, Weights, Reading } from './typography'
import { Density, Spacing, Shape, Containers } from './layout'
import { BrandExample, BrandProps } from './brand'
import { States, Timing, Keyboard } from './motion'

function chapter(...sections: [id: string, title: string, content: ComponentType][]) {
  const outline: Section[] = [['intro', '简介']]
  for (const [id, title] of sections) outline.push([id, title])
  return { sections, outline }
}

export const chapters = {
  colors: chapter(
    ['brand', '冰月青蓝', Brand],
    ['surfaces', '界面层次', Surfaces],
    ['boundaries', '边框与分隔线', Boundaries],
    ['roles', '前景与底色', Roles],
    ['hover', '悬停颜色', HoverColors],
    ['feedback', '状态提示', Feedback],
  ),
  typography: chapter(
    ['scale', '字号与行高', Scale],
    ['weight', '字体与字重', Weights],
    ['reading', '正文、数字与长文本', Reading],
  ),
  layout: chapter(
    ['density', '控件尺寸', Density],
    ['spacing', '间距', Spacing],
    ['shape', '圆角与阴影', Shape],
    ['containers', '容器与响应式布局', Containers],
  ),
  motion: chapter(['states', '操作反馈', States], ['timing', '过渡时长', Timing], ['keyboard', '键盘与焦点', Keyboard]),
  brand: chapter(['example', '品牌标识与产品字标', BrandExample], ['props', '常用属性', BrandProps]),
} satisfies Record<DesignPage['id'], ReturnType<typeof chapter>>
