import { createContext, useContext, type ReactNode } from 'react'
import { View, type ViewProps } from './react-native'

export interface EdgeInsets {
  top: number
  right: number
  bottom: number
  left: number
}

const defaultInsets: EdgeInsets = { top: 12, right: 0, bottom: 16, left: 0 }
const SafeAreaContext = createContext<EdgeInsets>(defaultInsets)

export function SafeAreaProvider({
  children,
  initialMetrics,
}: {
  children?: ReactNode
  initialMetrics?: { insets?: EdgeInsets } | null
}) {
  return (
    <SafeAreaContext.Provider value={initialMetrics?.insets ?? defaultInsets}>
      {children}
    </SafeAreaContext.Provider>
  )
}

export function SafeAreaView({
  edges = ['top', 'right', 'bottom', 'left'],
  style,
  ...props
}: ViewProps & { edges?: readonly ('top' | 'right' | 'bottom' | 'left')[] }) {
  const insets = useContext(SafeAreaContext)
  return (
    <View
      {...props}
      style={[
        {
          paddingTop: edges.includes('top') ? insets.top : 0,
          paddingRight: edges.includes('right') ? insets.right : 0,
          paddingBottom: edges.includes('bottom') ? insets.bottom : 0,
          paddingLeft: edges.includes('left') ? insets.left : 0,
        },
        style,
      ]}
    />
  )
}

export function useSafeAreaInsets(): EdgeInsets {
  return useContext(SafeAreaContext)
}
