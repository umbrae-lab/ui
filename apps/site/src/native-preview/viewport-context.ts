import { createContext, useContext } from 'react'

export interface NativeViewportContextValue {
  width: number
  height: number
  getContainerRect: () => DOMRect | null
}

export const NativeViewportContext = createContext<NativeViewportContextValue>({
  width: 375,
  height: 640,
  getContainerRect: () => null,
})

export function useNativeViewport() {
  return useContext(NativeViewportContext)
}
