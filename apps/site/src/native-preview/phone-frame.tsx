import {
  Component,
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ErrorInfo,
  type ReactNode,
} from 'react'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { UmiNativeProvider } from '@umbrae-lab/ui-native/provider'
import { NativeViewportContext } from './viewport-context'

const PHONE_INSETS = { top: 44, right: 0, bottom: 24, left: 0 }
const CANVAS_INSETS = { top: 12, right: 0, bottom: 16, left: 0 }

class PreviewErrorBoundary extends Component<
  { children: ReactNode },
  { error: Error | null }
> {
  state: { error: Error | null } = { error: null }

  static getDerivedStateFromError(error: Error) {
    return { error }
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Error is rendered inline in the preview frame instead of crashing the docs page.
  }

  render() {
    if (this.state.error) {
      return (
        <div className="flex flex-col items-center gap-2 p-4 text-center text-xs text-destructive">
          <p className="font-medium">预览渲染异常：{this.state.error.message}</p>
          <button
            type="button"
            onClick={() => this.setState({ error: null })}
            className="rounded-lg border border-border px-2.5 py-1 text-foreground hover:bg-muted"
          >
            重试预览
          </button>
        </div>
      )
    }
    return this.props.children
  }
}

export interface NativePreviewCanvasProps {
  children: ReactNode
  /** 是否以手机边框样式展示。 */
  phoneFrame?: boolean
  /** 预览卡片缩略模式（用于组件总览网格）。 */
  compact?: boolean
}

export function NativePreviewCanvas({
  children,
  phoneFrame = false,
  compact = false,
}: NativePreviewCanvasProps) {
  const viewportRef = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({
    width: phoneFrame ? 352 : 480,
    height: compact ? 224 : phoneFrame ? 763 : 460,
  })

  useLayoutEffect(() => {
    const el = viewportRef.current
    if (!el) return
    const update = () => {
      const width = el.clientWidth || (phoneFrame ? 352 : 480)
      const height = el.clientHeight || (phoneFrame ? 763 : 460)
      setSize((prev) => (prev.width === width && prev.height === height ? prev : { width, height }))
    }
    update()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [phoneFrame])

  const getContainerRect = useCallback(() => {
    return viewportRef.current?.getBoundingClientRect() ?? null
  }, [])

  const viewportValue = useMemo(
    () => ({ width: size.width, height: size.height, getContainerRect }),
    [size.width, size.height, getContainerRect],
  )

  const safeAreaMetrics = useMemo(
    () => ({
      frame: { x: 0, y: 0, width: size.width, height: size.height },
      insets: phoneFrame ? PHONE_INSETS : CANVAS_INSETS,
    }),
    [size.width, size.height, phoneFrame],
  )

  const viewportContent = (
    <NativeViewportContext.Provider value={viewportValue}>
      <div
        ref={viewportRef}
        data-umi-native-viewport=""
        className={
          compact
            ? 'relative flex min-h-56 w-full flex-1 flex-col items-center justify-center overflow-hidden p-5 text-sm'
            : phoneFrame
              ? 'relative flex aspect-[393/852] w-full flex-col overflow-hidden bg-background'
              : 'relative flex min-h-[400px] w-full flex-col items-center justify-center overflow-hidden rounded-2xl bg-background p-6 text-sm'
        }
      >
        <PreviewErrorBoundary>
          <SafeAreaProvider initialMetrics={safeAreaMetrics}>
            <UmiNativeProvider safeArea={false}>
              <div
                className={
                  phoneFrame
                    ? 'flex min-h-0 flex-1 flex-col items-center justify-center px-4 pt-12 pb-8'
                    : 'flex w-full flex-1 flex-col items-center justify-center'
                }
              >
                {children}
              </div>
            </UmiNativeProvider>
          </SafeAreaProvider>
        </PreviewErrorBoundary>
        {phoneFrame && (
          <>
            <div className="pointer-events-none absolute inset-x-0 top-0 z-[90] flex h-11 items-center justify-between px-7 pt-1 text-[11px] font-semibold text-foreground/80 select-none">
              <span>9:41</span>
              <span className="h-[22px] w-[84px] rounded-full bg-foreground/12 ring-1 ring-foreground/10 dark:bg-black/90" />
              <span>5G</span>
            </div>
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[90] flex h-6 items-end justify-center pb-2">
              <span className="h-1 w-28 rounded-full bg-foreground/25" />
            </div>
          </>
        )}
      </div>
    </NativeViewportContext.Provider>
  )

  if (!phoneFrame) {
    return viewportContent
  }

  return (
    <div className="mx-auto w-full max-w-[364px] overflow-hidden rounded-[3rem] border-[6px] border-foreground/15 bg-background shadow-xl">
      {viewportContent}
    </div>
  )
}
