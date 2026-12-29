import { View, type ViewProps } from 'react-native'
import { cn } from '../lib/cn'
import { useThemeColor } from '../provider/umi-native-provider'

export interface SeparatorProps extends ViewProps {
  /** 分隔线方向，默认水平。 */
  orientation?: 'horizontal' | 'vertical'
  /** 分隔线粗细（单位 dp），默认 1。 */
  thickness?: number
}

export function Separator({
  orientation = 'horizontal',
  thickness = 1,
  className,
  style,
  accessibilityElementsHidden = true,
  importantForAccessibility = 'no',
  ...props
}: SeparatorProps) {
  const separatorColor = useThemeColor('separator')
  const isHorizontal = orientation === 'horizontal'

  return (
    <View
      accessibilityElementsHidden={accessibilityElementsHidden}
      importantForAccessibility={importantForAccessibility}
      className={cn(
        'bg-separator shrink-0',
        isHorizontal ? 'w-full' : 'h-full self-stretch',
        className,
      )}
      style={[
        {
          backgroundColor: separatorColor,
          ...(isHorizontal ? { height: thickness } : { width: thickness }),
        },
        style,
      ]}
      {...props}
    />
  )
}
