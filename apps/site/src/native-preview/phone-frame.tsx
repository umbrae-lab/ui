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
import { UmiNativeProvider } from '@umbrae-lab/ui-native/provider'
import { NativeViewportContext } from './viewport-context'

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
  const [size, setSize] = useState({ width: phoneFrame ? 360 : 480, height: compact ? 224 : 460 })

  useLayoutEffect(() => {
    const el = viewportRef.current
    if (!el) return
    const update = () => {
      const width = el.clientWidth || 360
      const height = el.clientHeight || 460
      setSize((prev) => (prev.width === width && prev.height === height ? prev : { width, height }))
    }
    update()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const getContainerRect = useCallback(() => {
    return viewportRef.current?.getBoundingClientRect() ?? null
  }, [])

  const viewportValue = useMemo(
    () => ({ width: size.width, height: size.height, getContainerRect }),
    [size.width, size.height, getContainerRect],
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
              ? 'relative flex min-h-[540px] w-full flex-col overflow-hidden bg-background'
              : 'relative flex min-h-[400px] w-full flex-col items-center justify-center overflow-hidden rounded-2xl bg-background p-6 text-sm'
        }
      >
        <PreviewErrorBoundary>
          <UmiNativeProvider>
            <div
              className={
                phoneFrame
                  ? 'flex min-h-0 flex-1 flex-col items-center justify-center p-5'
                  : 'flex w-full flex-1 flex-col items-center justify-center'
              }
            >
              {children}
            </div>
          </UmiNativeProvider>
        </PreviewErrorBoundary>
      </div>
    </NativeViewportContext.Provider>
  )

  if (!phoneFrame) {
    return viewportContent
  }

  return (
    <div className="mx-auto w-full max-w-[375px] overflow-hidden rounded-[2.25rem] border-[6px] border-foreground/12 bg-background shadow-xl">
      <div className="flex items-center justify-between border-b border-separator/70 bg-background px-6 py-2.5 text-[11px] font-medium text-muted-foreground select-none">
        <span>9:41</span>
        <span className="h-4 w-20 rounded-full bg-foreground/10" />
        <span>5G</span>
      </div>
      {viewportContent}
      <div className="flex justify-center bg-background py-2">
        <span className="h-1 w-28 rounded-full bg-foreground/20" />
      </div>
    </div>
  )
}
