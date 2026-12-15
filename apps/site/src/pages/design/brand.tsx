import { brandPage } from '@/design'
import { ComponentExample, ComponentProps } from '../component-example'

export function BrandExample() {
  return <ComponentExample id={brandPage.component} />
}

export function BrandProps() {
  return (
    <ComponentProps
      props={{
        name: '品牌名称，同时用作图标的无障碍名称。',
        mark: '品牌图标，支持图片或 SVG 元素。',
        compact: '只显示图标，保留无障碍名称。',
        className: '通过字号设置整体尺寸，图标随文字缩放。',
      }}
    />
  )
}
