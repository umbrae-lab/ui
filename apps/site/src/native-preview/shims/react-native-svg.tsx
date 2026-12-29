import type { ReactNode } from 'react'
import { toCssStyle, type StyleProp, type ViewStyle } from './react-native'

export interface SvgProps {
  width?: number | string
  height?: number | string
  viewBox?: string
  fill?: string
  stroke?: string
  strokeWidth?: number | string
  className?: string
  style?: StyleProp<ViewStyle>
  children?: ReactNode
}

export function Svg({ style, children, ...props }: SvgProps) {
  return (
    <svg aria-hidden="true" style={toCssStyle(style)} {...props}>
      {children}
    </svg>
  )
}

export function Path(props: React.SVGProps<SVGPathElement>) {
  return <path {...props} />
}

export function Circle({
  strokeDasharray,
  ...props
}: Omit<React.SVGProps<SVGCircleElement>, 'strokeDasharray'> & {
  strokeDasharray?: string | number | number[]
}) {
  const dash = Array.isArray(strokeDasharray) ? strokeDasharray.join(' ') : strokeDasharray
  return <circle strokeDasharray={dash} {...props} />
}

export function Line(props: React.SVGProps<SVGLineElement>) {
  return <line {...props} />
}

export default Svg
