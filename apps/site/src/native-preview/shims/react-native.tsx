import {
  useContext,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type Ref,
} from 'react'
import { NativeViewportContext } from '../viewport-context'

export type ColorValue = string

export interface LayoutRectangle {
  x: number
  y: number
  width: number
  height: number
}

export interface LayoutChangeEvent {
  nativeEvent: { layout: LayoutRectangle }
}

export interface ScaledSize {
  width: number
  height: number
  scale: number
  fontScale: number
}

export interface NativeScrollEvent {
  contentOffset: { x: number; y: number }
  contentSize: { height: number; width: number }
  layoutMeasurement: { height: number; width: number }
}

export interface NativeSyntheticEvent<T = Record<string, unknown>> {
  nativeEvent: T
  preventDefault(): void
  stopPropagation(): void
}

export interface GestureResponderEvent {
  nativeEvent: {
    locationX: number
    locationY: number
    pageX: number
    pageY: number
    timestamp: number
  }
  preventDefault(): void
  stopPropagation(): void
}

type TransformItem =
  | { translateX: number }
  | { translateY: number }
  | { scale: number }
  | { scaleX: number }
  | { scaleY: number }
  | { rotate: string }

export type StyleProp<T> = T | null | undefined | false | ReadonlyArray<StyleProp<T>>

export interface ViewStyle {
  transform?: TransformItem[]
  [key: string]: unknown
}

export type TextStyle = ViewStyle
export type ImageStyle = ViewStyle

function flattenStyle(style: unknown): Record<string, unknown> {
  if (!style) return {}
  if (Array.isArray(style)) {
    return style.reduce<Record<string, unknown>>((acc, item) => {
      Object.assign(acc, flattenStyle(item))
      return acc
    }, {})
  }
  if (typeof style === 'object') {
    return { ...(style as Record<string, unknown>) }
  }
  return {}
}

export function toCssStyle(style: unknown): CSSProperties {
  const flat = flattenStyle(style)
  const css: Record<string, unknown> = {}

  for (const [key, value] of Object.entries(flat)) {
    if (value === undefined || value === null) continue
    if (key === 'transform' && Array.isArray(value)) {
      css.transform = value
        .map((entry) => {
          if (typeof entry !== 'object' || !entry) return ''
          const [tKey, tVal] = Object.entries(entry)[0] ?? []
          if (!tKey) return ''
          if (tKey === 'translateX' || tKey === 'translateY') {
            return `${tKey}(${typeof tVal === 'number' ? `${tVal}px` : String(tVal)})`
          }
          return `${tKey}(${String(tVal)})`
        })
        .filter(Boolean)
        .join(' ')
      continue
    }
    if (key === 'paddingHorizontal') {
      css.paddingLeft = value
      css.paddingRight = value
      continue
    }
    if (key === 'paddingVertical') {
      css.paddingTop = value
      css.paddingBottom = value
      continue
    }
    if (key === 'marginHorizontal') {
      css.marginLeft = value
      css.marginRight = value
      continue
    }
    if (key === 'marginVertical') {
      css.marginTop = value
      css.marginBottom = value
      continue
    }
    if (key === 'textDecorationLine') {
      css.textDecoration = value
      continue
    }
    if (key === 'pointerEvents') {
      if (value === 'none') css.pointerEvents = 'none'
      else if (value === 'auto' || value === 'box-only') css.pointerEvents = 'auto'
      continue
    }
    if (
      key === 'shadowColor' ||
      key === 'shadowOffset' ||
      key === 'shadowOpacity' ||
      key === 'shadowRadius' ||
      key === 'elevation' ||
      key === 'resizeMode' ||
      key === 'tintColor'
    ) {
      continue
    }
    css[key] = value
  }

  if (typeof flat.shadowOpacity === 'number' && flat.shadowOpacity > 0) {
    const radius = typeof flat.shadowRadius === 'number' ? flat.shadowRadius : 8
    const offset = (flat.shadowOffset as { width?: number; height?: number } | undefined) ?? {}
    css.boxShadow = `${offset.width ?? 0}px ${offset.height ?? 4}px ${radius * 2}px rgba(0, 0, 0, ${Math.min(flat.shadowOpacity * 0.45, 0.25)})`
  }

  return css as CSSProperties
}

export interface ViewHandle {
  measureInWindow(callback: (x: number, y: number, width: number, height: number) => void): void
  measure?(
    callback: (
      x: number,
      y: number,
      width: number,
      height: number,
      pageX: number,
      pageY: number,
    ) => void,
  ): void
}

function createResponderEvent(
  event: React.MouseEvent | React.PointerEvent,
  viewportRect: DOMRect | null,
): GestureResponderEvent {
  const rect = event.currentTarget.getBoundingClientRect()
  const baseX = viewportRect?.left ?? 0
  const baseY = viewportRect?.top ?? 0
  return {
    nativeEvent: {
      locationX: event.clientX - rect.left,
      locationY: event.clientY - rect.top,
      pageX: event.clientX - baseX,
      pageY: event.clientY - baseY,
      timestamp: Date.now(),
    },
    preventDefault: () => event.preventDefault(),
    stopPropagation: () => event.stopPropagation(),
  }
}

export interface AccessibilityState {
  disabled?: boolean
  selected?: boolean
  checked?: boolean | 'mixed'
  busy?: boolean
  expanded?: boolean
}

export interface AccessibilityValue {
  min?: number
  max?: number
  now?: number
  text?: string
}

export interface AccessibilityProps {
  accessible?: boolean
  accessibilityLabel?: string
  accessibilityHint?: string
  accessibilityRole?: string
  accessibilityState?: AccessibilityState
  accessibilityValue?: AccessibilityValue
  accessibilityLiveRegion?: 'none' | 'polite' | 'assertive'
  accessibilityElementsHidden?: boolean
  importantForAccessibility?: 'auto' | 'yes' | 'no' | 'no-hide-descendants'
}

export interface ViewProps extends AccessibilityProps {
  ref?: Ref<ViewHandle>
  children?: ReactNode
  className?: string
  style?: StyleProp<ViewStyle>
  testID?: string
  nativeID?: string
  pointerEvents?: 'box-none' | 'none' | 'box-only' | 'auto'
  onLayout?: (event: LayoutChangeEvent) => void
  collapsable?: boolean
}

export function View({
  ref,
  children,
  className,
  style,
  testID,
  nativeID,
  pointerEvents,
  onLayout,
  accessibilityLabel,
  accessibilityRole,
  accessibilityState,
  accessibilityLiveRegion,
}: ViewProps) {
  const elRef = useRef<HTMLDivElement>(null)
  const viewport = useContext(NativeViewportContext)
  const onLayoutRef = useRef(onLayout)
  onLayoutRef.current = onLayout
  const lastLayoutRef = useRef<LayoutRectangle | null>(null)
  const hasOnLayout = Boolean(onLayout)

  useImperativeHandle(ref, () => ({
    measureInWindow(callback) {
      const el = elRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const container = viewport.getContainerRect()
      const x = container ? rect.left - container.left : rect.left
      const y = container ? rect.top - container.top : rect.top
      callback(x, y, rect.width, rect.height)
    },
    measure(callback) {
      const el = elRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const container = viewport.getContainerRect()
      const pageX = container ? rect.left - container.left : rect.left
      const pageY = container ? rect.top - container.top : rect.top
      callback(el.offsetLeft, el.offsetTop, rect.width, rect.height, pageX, pageY)
    },
  }))

  useLayoutEffect(() => {
    const el = elRef.current
    if (!el || !hasOnLayout) return
    const notify = () => {
      const next: LayoutRectangle = {
        x: el.offsetLeft,
        y: el.offsetTop,
        width: el.offsetWidth,
        height: el.offsetHeight,
      }
      const prev = lastLayoutRef.current
      if (
        prev &&
        prev.x === next.x &&
        prev.y === next.y &&
        prev.width === next.width &&
        prev.height === next.height
      ) {
        return
      }
      lastLayoutRef.current = next
      onLayoutRef.current?.({ nativeEvent: { layout: next } })
    }
    notify()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(notify)
    observer.observe(el)
    return () => observer.disconnect()
  }, [hasOnLayout])

  const css = toCssStyle(style)
  if (pointerEvents === 'none') {
    css.pointerEvents = 'none'
  } else if (pointerEvents === 'auto' || pointerEvents === 'box-only') {
    css.pointerEvents = 'auto'
  }
  const pointerClass = pointerEvents === 'box-none' ? 'umi-box-none ' : ''

  const basePosition = className && /\b(absolute|fixed|sticky)\b/.test(className) ? '' : 'relative '
  const baseDir = className && /\bflex-(row|col)(-reverse)?\b/.test(className) ? '' : 'flex-col '

  return (
    <div
      ref={elRef}
      id={nativeID}
      data-testid={testID}
      data-pointer-events={pointerEvents}
      aria-label={accessibilityLabel}
      aria-disabled={accessibilityState?.disabled}
      aria-selected={accessibilityState?.selected}
      aria-checked={accessibilityState?.checked}
      aria-busy={accessibilityState?.busy}
      aria-expanded={accessibilityState?.expanded}
      aria-live={accessibilityLiveRegion === 'none' ? undefined : accessibilityLiveRegion}
      role={accessibilityRole === 'none' ? undefined : accessibilityRole}
      className={
        className
          ? `${pointerClass}${basePosition}flex ${baseDir}${className}`
          : `${pointerClass}relative flex flex-col`
      }
      style={css}
    >
      {children}
    </div>
  )
}

export interface TextProps extends AccessibilityProps {
  ref?: Ref<ViewHandle>
  children?: ReactNode
  className?: string
  style?: StyleProp<TextStyle>
  testID?: string
  numberOfLines?: number
  ellipsizeMode?: 'head' | 'middle' | 'tail' | 'clip'
  selectable?: boolean
  onPress?: (event: GestureResponderEvent) => void
}

export function Text({
  children,
  className,
  style,
  testID,
  numberOfLines,
  onPress,
  accessibilityLabel,
}: TextProps) {
  const viewport = useContext(NativeViewportContext)
  const css = toCssStyle(style)
  if (numberOfLines === 1) {
    css.overflow = 'hidden'
    css.textOverflow = 'ellipsis'
    css.whiteSpace = 'nowrap'
  } else if (numberOfLines && numberOfLines > 1) {
    css.display = '-webkit-box'
    css.overflow = 'hidden'
    ;(css as Record<string, unknown>).WebkitLineClamp = numberOfLines
    ;(css as Record<string, unknown>).WebkitBoxOrient = 'vertical'
  }
  return (
    <span
      data-testid={testID}
      aria-label={accessibilityLabel}
      className={className}
      style={css}
      onClick={onPress ? (e) => onPress(createResponderEvent(e, viewport.getContainerRect())) : undefined}
    >
      {children}
    </span>
  )
}

export interface PressableProps extends Omit<ViewProps, 'children' | 'style'> {
  children?: ReactNode | ((state: { pressed: boolean; hovered?: boolean; focused?: boolean }) => ReactNode)
  style?:
    | StyleProp<ViewStyle>
    | ((state: { pressed: boolean; hovered?: boolean; focused?: boolean }) => StyleProp<ViewStyle>)
  disabled?: boolean | null
  onPress?: ((event: GestureResponderEvent) => void) | null
  onPressIn?: ((event: GestureResponderEvent) => void) | null
  onPressOut?: ((event: GestureResponderEvent) => void) | null
  onLongPress?: ((event: GestureResponderEvent) => void) | null
  hitSlop?: number | { top?: number; bottom?: number; left?: number; right?: number }
  android_ripple?: { color?: ColorValue; borderless?: boolean; radius?: number } | null
}

export function Pressable({
  ref,
  children,
  className,
  style,
  disabled,
  onPress,
  onPressIn,
  onPressOut,
  onLayout,
  testID,
  accessibilityLabel,
  accessibilityRole,
  accessibilityState,
  pointerEvents,
}: PressableProps) {
  const elRef = useRef<HTMLDivElement>(null)
  const viewport = useContext(NativeViewportContext)
  const [pressed, setPressed] = useState(false)
  const onLayoutRef = useRef(onLayout)
  onLayoutRef.current = onLayout
  const lastLayoutRef = useRef<LayoutRectangle | null>(null)
  const hasOnLayout = Boolean(onLayout)

  useImperativeHandle(ref, () => ({
    measureInWindow(callback) {
      const el = elRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const container = viewport.getContainerRect()
      const x = container ? rect.left - container.left : rect.left
      const y = container ? rect.top - container.top : rect.top
      callback(x, y, rect.width, rect.height)
    },
  }))

  useLayoutEffect(() => {
    const el = elRef.current
    if (!el || !hasOnLayout) return
    const notify = () => {
      const next: LayoutRectangle = {
        x: el.offsetLeft,
        y: el.offsetTop,
        width: el.offsetWidth,
        height: el.offsetHeight,
      }
      const prev = lastLayoutRef.current
      if (
        prev &&
        prev.x === next.x &&
        prev.y === next.y &&
        prev.width === next.width &&
        prev.height === next.height
      ) {
        return
      }
      lastLayoutRef.current = next
      onLayoutRef.current?.({ nativeEvent: { layout: next } })
    }
    notify()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(notify)
    observer.observe(el)
    return () => observer.disconnect()
  }, [hasOnLayout])

  const resolvedStyle = typeof style === 'function' ? style({ pressed }) : style
  const css = toCssStyle(resolvedStyle)
  if (pointerEvents === 'none') css.pointerEvents = 'none'
  else if (pointerEvents === 'auto' || pointerEvents === 'box-only') css.pointerEvents = 'auto'
  const pointerClass = pointerEvents === 'box-none' ? 'umi-box-none ' : ''
  const isDisabled = Boolean(disabled || accessibilityState?.disabled)

  const basePosition = className && /\b(absolute|fixed|sticky)\b/.test(className) ? '' : 'relative '
  const baseDir = className && /\bflex-(row|col)(-reverse)?\b/.test(className) ? '' : 'flex-col '

  return (
    <div
      ref={elRef}
      data-testid={testID}
      data-pointer-events={pointerEvents}
      role={accessibilityRole === 'none' ? undefined : (accessibilityRole ?? 'button')}
      tabIndex={isDisabled ? -1 : 0}
      aria-label={accessibilityLabel}
      aria-disabled={isDisabled}
      aria-selected={accessibilityState?.selected}
      aria-checked={accessibilityState?.checked}
      aria-expanded={accessibilityState?.expanded}
      aria-busy={accessibilityState?.busy}
      className={
        className
          ? `${pointerClass}${basePosition}flex ${baseDir}select-none ${isDisabled ? 'cursor-not-allowed' : 'cursor-pointer'} ${className}`
          : `${pointerClass}relative flex flex-col select-none ${isDisabled ? 'cursor-not-allowed' : 'cursor-pointer'}`
      }
      style={css}
      onPointerDown={(e) => {
        if (isDisabled) return
        setPressed(true)
        onPressIn?.(createResponderEvent(e, viewport.getContainerRect()))
      }}
      onPointerUp={(e) => {
        if (pressed) {
          setPressed(false)
          onPressOut?.(createResponderEvent(e, viewport.getContainerRect()))
        }
      }}
      onPointerLeave={(e) => {
        if (pressed) {
          setPressed(false)
          onPressOut?.(createResponderEvent(e, viewport.getContainerRect()))
        }
      }}
      onClick={(e) => {
        if (isDisabled) return
        onPress?.(createResponderEvent(e, viewport.getContainerRect()))
      }}
      onKeyDown={(e) => {
        if (isDisabled) return
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onPress?.({
            nativeEvent: { locationX: 0, locationY: 0, pageX: 0, pageY: 0, timestamp: Date.now() },
            preventDefault: () => e.preventDefault(),
            stopPropagation: () => e.stopPropagation(),
          })
        }
      }}
    >
      {typeof children === 'function' ? children({ pressed }) : children}
    </div>
  )
}

export interface TextInputHandle extends ViewHandle {
  focus(): void
  blur(): void
  clear(): void
  isFocused(): boolean
}

export interface TextInputProps extends AccessibilityProps {
  ref?: Ref<TextInputHandle>
  className?: string
  style?: StyleProp<TextStyle>
  testID?: string
  value?: string
  defaultValue?: string
  placeholder?: string
  placeholderTextColor?: ColorValue
  editable?: boolean
  multiline?: boolean
  numberOfLines?: number
  maxLength?: number
  secureTextEntry?: boolean
  autoFocus?: boolean
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters'
  autoComplete?: string
  autoCorrect?: boolean
  keyboardType?: string
  returnKeyType?: 'done' | 'go' | 'next' | 'search' | 'send'
  selectionColor?: ColorValue
  textAlignVertical?: 'auto' | 'top' | 'bottom' | 'center'
  onChangeText?: (text: string) => void
  onFocus?: (event: NativeSyntheticEvent<{ target: number }>) => void
  onBlur?: (event: NativeSyntheticEvent<{ target: number }>) => void
  onSubmitEditing?: (event: NativeSyntheticEvent<{ text: string }>) => void
  onKeyPress?: (event: NativeSyntheticEvent<{ key: string }>) => void
  caretHidden?: boolean
  inputMode?: 'none' | 'text' | 'decimal' | 'numeric' | 'tel' | 'search' | 'email' | 'url'
}

export function TextInput({
  ref,
  className,
  style,
  testID,
  value,
  defaultValue,
  placeholder,
  editable = true,
  multiline = false,
  numberOfLines,
  maxLength,
  secureTextEntry,
  autoFocus,
  keyboardType,
  onChangeText,
  onFocus,
  onBlur,
  onSubmitEditing,
  onKeyPress,
  accessibilityLabel,
}: TextInputProps) {
  const inputRef = useRef<HTMLInputElement & HTMLTextAreaElement>(null)
  const viewport = useContext(NativeViewportContext)

  useImperativeHandle(ref, () => ({
    focus: () => inputRef.current?.focus(),
    blur: () => inputRef.current?.blur(),
    clear: () => {
      if (inputRef.current) inputRef.current.value = ''
      onChangeText?.('')
    },
    isFocused: () => document.activeElement === inputRef.current,
    measureInWindow(callback) {
      const el = inputRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const container = viewport.getContainerRect()
      callback(
        container ? rect.left - container.left : rect.left,
        container ? rect.top - container.top : rect.top,
        rect.width,
        rect.height,
      )
    },
  }))

  const css = toCssStyle(style)
  const commonProps = {
    'data-testid': testID,
    'aria-label': accessibilityLabel,
    value,
    defaultValue,
    placeholder,
    disabled: !editable,
    maxLength,
    autoFocus,
    className: className ? `outline-none bg-transparent ${className}` : 'outline-none bg-transparent',
    style: css,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      onChangeText?.(e.target.value)
    },
    onFocus: (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      onFocus?.({
        nativeEvent: { target: 0 },
        preventDefault: () => e.preventDefault(),
        stopPropagation: () => e.stopPropagation(),
      })
    },
    onBlur: (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      onBlur?.({
        nativeEvent: { target: 0 },
        preventDefault: () => e.preventDefault(),
        stopPropagation: () => e.stopPropagation(),
      })
    },
    onKeyDown: (e: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      onKeyPress?.({
        nativeEvent: { key: e.key },
        preventDefault: () => e.preventDefault(),
        stopPropagation: () => e.stopPropagation(),
      })
      if (e.key === 'Enter' && !multiline) {
        onSubmitEditing?.({
          nativeEvent: { text: e.currentTarget.value },
          preventDefault: () => e.preventDefault(),
          stopPropagation: () => e.stopPropagation(),
        })
      }
    },
  }

  if (multiline) {
    return (
      <textarea
        ref={inputRef as unknown as Ref<HTMLTextAreaElement>}
        rows={numberOfLines ?? 4}
        {...commonProps}
      />
    )
  }

  const inputType = secureTextEntry
    ? 'password'
    : keyboardType === 'email-address'
      ? 'email'
      : keyboardType === 'numeric' || keyboardType === 'number-pad'
        ? 'tel'
        : 'text'

  return (
    <input
      ref={inputRef as unknown as Ref<HTMLInputElement>}
      type={inputType}
      {...commonProps}
    />
  )
}

export interface ImageProps extends AccessibilityProps {
  className?: string
  style?: StyleProp<ImageStyle>
  source: { uri?: string; headers?: Record<string, string> } | number
  resizeMode?: 'cover' | 'contain' | 'stretch' | 'repeat' | 'center'
  onLoad?: () => void
  onError?: () => void
  testID?: string
}

export function Image({
  className,
  style,
  source,
  resizeMode = 'cover',
  onLoad,
  onError,
  accessibilityLabel,
  testID,
}: ImageProps) {
  const uri = typeof source === 'object' ? source.uri : undefined
  const css = toCssStyle(style)
  css.objectFit = resizeMode === 'contain' ? 'contain' : resizeMode === 'stretch' ? 'fill' : 'cover'

  useEffect(() => {
    if (!uri) onError?.()
  }, [uri, onError])

  if (!uri) return null
  return (
    <img
      data-testid={testID}
      src={uri}
      alt={accessibilityLabel ?? ''}
      className={className}
      style={css}
      onLoad={onLoad}
      onError={onError}
    />
  )
}

export interface ScrollViewProps extends ViewProps {
  horizontal?: boolean
  showsVerticalScrollIndicator?: boolean
  showsHorizontalScrollIndicator?: boolean
  contentContainerStyle?: StyleProp<ViewStyle>
  contentContainerClassName?: string
  keyboardShouldPersistTaps?: 'always' | 'never' | 'handled'
  bounces?: boolean
  scrollEventThrottle?: number
  onScroll?: (event: NativeSyntheticEvent<NativeScrollEvent>) => void
  onContentSizeChange?: (width: number, height: number) => void
  nestedScrollEnabled?: boolean
}

export function ScrollView({
  children,
  className,
  style,
  horizontal = false,
  showsVerticalScrollIndicator = true,
  showsHorizontalScrollIndicator = true,
  contentContainerStyle,
  contentContainerClassName,
  onScroll,
  onLayout,
  onContentSizeChange,
  testID,
}: ScrollViewProps) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const onLayoutRef = useRef(onLayout)
  onLayoutRef.current = onLayout
  const onContentSizeChangeRef = useRef(onContentSizeChange)
  onContentSizeChangeRef.current = onContentSizeChange
  const lastLayoutRef = useRef<LayoutRectangle | null>(null)
  const lastContentRef = useRef<{ w: number; h: number } | null>(null)
  const hasObservers = Boolean(onLayout || onContentSizeChange)

  useLayoutEffect(() => {
    const el = scrollRef.current
    const contentEl = contentRef.current
    if (!el || !hasObservers) return
    const notify = () => {
      const nextLayout: LayoutRectangle = {
        x: el.offsetLeft,
        y: el.offsetTop,
        width: el.clientWidth,
        height: el.clientHeight,
      }
      const prevLayout = lastLayoutRef.current
      if (
        !prevLayout ||
        prevLayout.x !== nextLayout.x ||
        prevLayout.y !== nextLayout.y ||
        prevLayout.width !== nextLayout.width ||
        prevLayout.height !== nextLayout.height
      ) {
        lastLayoutRef.current = nextLayout
        onLayoutRef.current?.({ nativeEvent: { layout: nextLayout } })
      }
      if (contentEl) {
        const w = contentEl.scrollWidth
        const h = contentEl.scrollHeight
        const prevContent = lastContentRef.current
        if (!prevContent || prevContent.w !== w || prevContent.h !== h) {
          lastContentRef.current = { w, h }
          onContentSizeChangeRef.current?.(w, h)
        }
      }
    }
    notify()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(notify)
    observer.observe(el)
    if (contentEl) observer.observe(contentEl)
    return () => observer.disconnect()
  }, [hasObservers])

  const hideBar = horizontal ? !showsHorizontalScrollIndicator : !showsVerticalScrollIndicator

  return (
    <div
      ref={scrollRef}
      data-testid={testID}
      className={`${horizontal ? 'overflow-x-auto overflow-y-hidden' : 'overflow-y-auto overflow-x-hidden'} ${hideBar ? '[scrollbar-width:none] [&::-webkit-scrollbar]:hidden' : ''} ${className ?? ''}`}
      style={toCssStyle(style)}
      onScroll={(e) => {
        const el = e.currentTarget
        onScroll?.({
          nativeEvent: {
            contentOffset: { x: el.scrollLeft, y: el.scrollTop },
            contentSize: { width: el.scrollWidth, height: el.scrollHeight },
            layoutMeasurement: { width: el.clientWidth, height: el.clientHeight },
          },
          preventDefault: () => e.preventDefault(),
          stopPropagation: () => e.stopPropagation(),
        })
      }}
    >
      <div
        ref={contentRef}
        className={`flex ${horizontal ? 'flex-row w-max' : 'flex-col'} ${contentContainerClassName ?? ''}`}
        style={toCssStyle(contentContainerStyle)}
      >
        {children}
      </div>
    </div>
  )
}

export interface ModalProps {
  visible?: boolean
  transparent?: boolean
  animationType?: 'none' | 'slide' | 'fade'
  statusBarTranslucent?: boolean
  navigationBarTranslucent?: boolean
  presentationStyle?: 'fullScreen' | 'pageSheet' | 'formSheet' | 'overFullScreen'
  onRequestClose?: () => void
  onShow?: () => void
  children?: ReactNode
}

export function Modal({ visible, onRequestClose, children }: ModalProps) {
  useEffect(() => {
    if (!visible || !onRequestClose) return
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onRequestClose()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [visible, onRequestClose])

  if (!visible) return null
  return <div className="absolute inset-0 z-50 flex flex-col">{children}</div>
}

export const StyleSheet = {
  create<T extends Record<string, ViewStyle>>(styles: T): T {
    return styles
  },
  flatten<T>(style?: StyleProp<T>): T {
    return flattenStyle(style) as T
  },
  hairlineWidth: 1,
  absoluteFillObject: {
    position: 'absolute' as const,
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  },
}

export const Platform = {
  OS: 'ios' as const,
  Version: 18,
  select<T>(specifics: Partial<Record<'ios' | 'android' | 'web' | 'default', T>>): T | undefined {
    return specifics.ios ?? specifics.web ?? specifics.default
  },
}

export const I18nManager = { isRTL: false }

export const BackHandler = {
  addEventListener(_eventName: 'hardwareBackPress', handler: () => boolean | null | undefined) {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') handler()
    }
    window.addEventListener('keydown', onKeyDown)
    return {
      remove() {
        window.removeEventListener('keydown', onKeyDown)
      },
    }
  },
}

export const Keyboard = {
  dismiss() {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur()
    }
  },
}

export const Linking = {
  async openURL(url: string) {
    window.open(url, '_blank', 'noopener,noreferrer')
  },
  async canOpenURL() {
    return true
  },
}

export function useColorScheme(): 'light' | 'dark' {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))
  useEffect(() => {
    const update = () => setDark(document.documentElement.classList.contains('dark'))
    update()
    const observer = new MutationObserver(update)
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    return () => observer.disconnect()
  }, [])
  return dark ? 'dark' : 'light'
}

export function useWindowDimensions(): ScaledSize {
  const viewport = useContext(NativeViewportContext)
  return {
    width: viewport.width,
    height: viewport.height,
    scale: typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1,
    fontScale: 1,
  }
}
