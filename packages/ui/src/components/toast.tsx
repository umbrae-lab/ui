import { createContext, useContext, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Toast } from 'radix-ui'
import { Check, CircleAlert, Info, LoaderCircle, TriangleAlert, X } from 'lucide-react'

import { Button } from '@umbrae-lab/ui/components/button'
import { cn } from '@umbrae-lab/ui/lib/utils'

const placements = {
  'top start': 'top-0 start-0',
  top: 'top-0 left-1/2 -translate-x-1/2',
  'top end': 'top-0 end-0',
  'bottom start': 'bottom-0 start-0',
  bottom: 'bottom-0 left-1/2 -translate-x-1/2',
  'bottom end': 'bottom-0 end-0',
}
const variants = {
  success: { icon: Check, color: 'bg-success-soft text-success' },
  error: { icon: CircleAlert, color: 'bg-destructive-soft text-destructive' },
  warning: { icon: TriangleAlert, color: 'bg-warning-soft text-warning' },
  info: { icon: Info, color: 'bg-primary-soft text-primary' },
  loading: { icon: LoaderCircle, color: 'bg-primary-soft text-primary' },
}

export type ToastPlacement = keyof typeof placements

interface ToastMessage {
  title: string
  description?: ReactNode
  duration?: number
}

type Notice = ToastMessage & { variant?: Exclude<keyof typeof variants, 'loading'> }
type Item = ToastMessage & { id: number; variant: keyof typeof variants }
type Message = string | ToastMessage
type ResultMessage<T> = Message | ((value: T) => Message)
interface PromiseMessages<T> {
  loading: Message
  success: ResultMessage<T>
  error: ResultMessage<unknown>
}
interface Notify {
  (notice: Notice): void
  promise<T>(task: Promise<T>, messages: PromiseMessages<T>): Promise<T>
}

const ToastContext = createContext<Notify | null>(null)

export function useToast() {
  const notify = useContext(ToastContext)
  if (!notify) throw new Error('useToast 需要在 ToastProvider 内使用')
  return notify
}

function content(message: Message): ToastMessage {
  return typeof message === 'string' ? { title: message } : message
}

interface ToastProviderProps {
  children: ReactNode
  duration?: number
  placement?: ToastPlacement
  isExpanded?: boolean
  maxVisibleToasts?: number
}

export function ToastProvider({
  children,
  duration = 3500,
  placement = 'bottom',
  isExpanded = false,
  maxVisibleToasts = 3,
}: ToastProviderProps) {
  const [items, setItems] = useState<Item[]>([])
  const sequence = useRef(0)

  const notify = useMemo<Notify>(() => {
    function add(message: Message, variant: Item['variant']) {
      const id = ++sequence.current
      const item = { ...content(message), id, variant }
      setItems((list) => [...list, item].slice(-Math.max(1, maxVisibleToasts)))
      return id
    }

    function promise<T>(task: Promise<T>, messages: PromiseMessages<T>) {
      const id = add(messages.loading, 'loading')
      function settle(message: Message, variant: 'success' | 'error') {
        // 保留原位置，用户关闭的通知在任务完成后也保持关闭。
        const result = { ...content(message), id, variant }
        setItems((list) => list.map((item) => (item.id === id ? result : item)))
      }
      task.then(
        (value) => settle(typeof messages.success === 'function' ? messages.success(value) : messages.success, 'success'),
        (error: unknown) => settle(typeof messages.error === 'function' ? messages.error(error) : messages.error, 'error'),
      )
      return task
    }

    function show(notice: Notice) {
      add(notice, notice.variant ?? 'info')
    }

    return Object.assign(show, { promise })
  }, [maxVisibleToasts])

  return (
    <ToastContext.Provider value={notify}>
      {children}
      {items.length > 0 &&
        typeof document !== 'undefined' &&
        createPortal(
          <ToastStack
            items={items}
            duration={duration}
            placement={placement}
            isExpanded={isExpanded}
            onClose={(id) => setItems((list) => list.filter((item) => item.id !== id))}
          />,
          document.body,
        )}
    </ToastContext.Provider>
  )
}

interface StackProps {
  items: Item[]
  duration: number
  placement: ToastPlacement
  isExpanded: boolean
  onClose: (id: number) => void
}

function ToastStack({ items, duration, placement, isExpanded, onClose }: StackProps) {
  const [paused, setPaused] = useState(false)
  const top = placement.startsWith('top')
  return (
    <Toast.Provider label="提示" swipeDirection={placement.endsWith('start') ? 'left' : 'right'}>
      <Toast.Viewport
        label="消息通知，按 {hotkey} 将焦点移至通知区域"
        data-slot="toast-viewport"
        data-placement={placement}
        data-expanded={isExpanded}
        className={cn(
          'fixed z-[80] flex max-h-dvh w-[min(26rem,100vw)] gap-3 overflow-y-auto overscroll-contain p-4 outline-none [scrollbar-width:none]',
          top ? 'flex-col-reverse' : 'flex-col',
          placements[placement],
        )}
      />
      {items.map((item, index) => (
        <ToastCard
          key={item.id}
          item={item}
          depth={items.length - index - 1}
          duration={item.duration ?? duration}
          paused={paused}
          setPaused={setPaused}
          onClose={onClose}
        />
      ))}
    </Toast.Provider>
  )
}

interface CardProps {
  item: Item
  depth: number
  duration: number
  paused: boolean
  setPaused: (paused: boolean) => void
  onClose: (id: number) => void
}

function ToastCard({ item, depth, duration, paused, setPaused, onClose }: CardProps) {
  const root = useRef<HTMLLIElement>(null)
  const { id, title, description, variant } = item
  const lifetime = variant === 'loading' || duration <= 0 ? Infinity : duration

  function handleOpenChange(open: boolean) {
    if (open) return
    // 等待 Radix 的退出动画，减少动效模式下立即移除。
    const exit = root.current?.getAnimations?.().find((animation) => animation instanceof CSSAnimation)
    if (exit) void exit.finished.then(() => onClose(id), () => onClose(id))
    else onClose(id)
  }

  return (
    <Toast.Root
      ref={root}
      data-slot="toast"
      data-variant={variant}
      data-frontmost={depth === 0}
      duration={lifetime}
      onPause={() => setPaused(true)}
      onResume={() => setPaused(false)}
      onOpenChange={handleOpenChange}
      style={{ '--toast-scale': Math.max(0.75, 1 - depth * 0.05), touchAction: 'pan-y' } as CSSProperties}
      className="relative isolate grid shrink-0 rounded-lg text-sm text-popover-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="min-h-0 overflow-hidden rounded-[inherit]">
        <div className="flex items-start gap-3.5 py-4 ps-5 pe-3">
          <ToastIcon variant={variant} duration={lifetime} paused={paused} />
          <div
            className="flex min-h-9 min-w-0 flex-1 flex-col justify-center wrap-anywhere"
            aria-live="polite"
            aria-atomic="true"
          >
            <Toast.Title className="font-medium">{title}</Toast.Title>
            {description && (
              <Toast.Description className="mt-1 whitespace-pre-line text-muted-foreground">
                {description}
              </Toast.Description>
            )}
          </div>
          <Toast.Close asChild>
            <Button
              type="button"
              size="icon-sm"
              variant="ghost"
              className="rounded-full text-muted-foreground"
              aria-label="关闭提示"
              onMouseDown={(event) => event.preventDefault()}
            >
              <X />
            </Button>
          </Toast.Close>
        </div>
      </div>
    </Toast.Root>
  )
}

function ToastIcon({ variant, duration, paused }: { variant: Item['variant']; duration: number; paused: boolean }) {
  const { icon: Icon, color } = variants[variant]
  return (
    <div aria-hidden="true" className={cn('relative grid size-9 shrink-0 place-items-center rounded-full', color)}>
      <Icon className={cn('size-4.5', variant === 'loading' && 'motion-safe:animate-spin')} strokeWidth={2.25} />
      {Number.isFinite(duration) && (
        <svg
          aria-hidden="true"
          viewBox="0 0 44 44"
          className="absolute -inset-1 size-11 -rotate-90 fill-none stroke-current motion-reduce:hidden"
          strokeWidth="1.75"
        >
          <circle cx="22" cy="22" r="20" className="opacity-15" />
          <circle
            key={duration}
            cx="22"
            cy="22"
            r="20"
            pathLength="100"
            strokeDasharray="100"
            strokeLinecap="round"
            className="motion-safe:animate-[umi-toast-countdown_linear_forwards]"
            style={{ animationDuration: `${duration}ms`, animationPlayState: paused ? 'paused' : 'running' }}
          />
        </svg>
      )}
    </div>
  )
}
