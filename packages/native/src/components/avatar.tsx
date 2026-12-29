import { cva, type VariantProps } from 'class-variance-authority'
import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { Image, type ImageProps, StyleSheet, Text, View, type ViewProps } from 'react-native'
import { cn } from '../lib/cn'

export const avatarVariants = cva(
  'relative overflow-hidden items-center justify-center bg-muted shrink-0',
  {
    variants: {
      size: {
        xs: 'w-6 h-6',
        sm: 'w-8 h-8',
        default: 'w-10 h-10',
        lg: 'w-12 h-12',
        xl: 'w-16 h-16',
      },
      radius: {
        full: 'rounded-full',
        lg: 'rounded-xl',
        md: 'rounded-lg',
      },
    },
    defaultVariants: {
      size: 'default',
      radius: 'full',
    },
  },
)

type AvatarSize = NonNullable<VariantProps<typeof avatarVariants>['size']>
type AvatarRadius = NonNullable<VariantProps<typeof avatarVariants>['radius']>
type AvatarImageStatus = 'idle' | 'loading' | 'loaded' | 'error'

const avatarFallbackTextSize: Record<AvatarSize, string> = {
  xs: 'text-[10px]',
  sm: 'text-xs',
  default: 'text-sm',
  lg: 'text-base',
  xl: 'text-xl',
}

interface AvatarContextValue {
  size: AvatarSize
  radius: AvatarRadius
  status: AvatarImageStatus
  setStatus: (status: AvatarImageStatus) => void
}

const AvatarContext = createContext<AvatarContextValue | null>(null)

function useAvatarContext(): AvatarContextValue {
  const ctx = useContext(AvatarContext)
  if (!ctx) {
    return {
      size: 'default',
      radius: 'full',
      status: 'idle',
      setStatus: () => {},
    }
  }
  return ctx
}

export interface AvatarProps extends ViewProps, VariantProps<typeof avatarVariants> {}

export function Avatar({
  size = 'default',
  radius = 'full',
  className,
  children,
  ...props
}: AvatarProps) {
  const [status, setStatus] = useState<AvatarImageStatus>('idle')
  const resolvedSize: AvatarSize = size ?? 'default'
  const resolvedRadius: AvatarRadius = radius ?? 'full'

  const contextValue = useMemo<AvatarContextValue>(
    () => ({
      size: resolvedSize,
      radius: resolvedRadius,
      status,
      setStatus,
    }),
    [resolvedSize, resolvedRadius, status],
  )

  return (
    <AvatarContext.Provider value={contextValue}>
      <View
        className={cn(avatarVariants({ size: resolvedSize, radius: resolvedRadius }), className)}
        {...props}
      >
        {children}
      </View>
    </AvatarContext.Provider>
  )
}

export interface AvatarImageProps extends Omit<ImageProps, 'source'> {
  /** 图片 URL 字符串，作为 source={{ uri }} 的快捷方式。 */
  src?: string
  /** React Native 原生图片资源。 */
  source?: ImageProps['source']
}

export function AvatarImage({
  src,
  source,
  resizeMode = 'cover',
  className,
  style,
  onLoad,
  onError,
  ...props
}: AvatarImageProps) {
  const { status, setStatus } = useAvatarContext()

  const resolvedSource = useMemo<ImageProps['source'] | null>(() => {
    if (source !== undefined) return source
    if (src && src.trim().length > 0) return { uri: src }
    return null
  }, [source, src])

  const sourceKey =
    typeof resolvedSource === 'number'
      ? `asset:${resolvedSource}`
      : resolvedSource?.uri
        ? `uri:${resolvedSource.uri}`
        : ''

  useEffect(() => {
    if (!sourceKey) {
      setStatus('error')
      return
    }
    setStatus('loading')
  }, [sourceKey, setStatus])

  if (!resolvedSource || status === 'error') {
    return null
  }

  return (
    <Image
      source={resolvedSource}
      resizeMode={resizeMode}
      className={cn('w-full h-full', className)}
      style={[StyleSheet.absoluteFillObject, style]}
      onLoad={() => {
        setStatus('loaded')
        onLoad?.()
      }}
      onError={() => {
        setStatus('error')
        onError?.()
      }}
      {...props}
    />
  )
}

export interface AvatarFallbackProps extends ViewProps {
  /** 文本子元素的自定义样式类。 */
  textClassName?: string
}

export function AvatarFallback({
  className,
  textClassName,
  children,
  ...props
}: AvatarFallbackProps) {
  const { size, status } = useAvatarContext()

  if (status === 'loaded') {
    return null
  }

  const content =
    typeof children === 'string' || typeof children === 'number' ? (
      <Text
        numberOfLines={1}
        className={cn(
          'font-medium text-muted-foreground',
          avatarFallbackTextSize[size],
          textClassName,
        )}
      >
        {children}
      </Text>
    ) : (
      children
    )

  return (
    <View
      className={cn('w-full h-full items-center justify-center bg-muted', className)}
      {...props}
    >
      {content}
    </View>
  )
}

const CJK_REGEX = /[\u3040-\u30FF\u3400-\u4DBF\u4E00-\u9FFF\uAC00-\uD7AF]/

function getAvatarInitials(name: string): string {
  const trimmed = name.trim()
  if (!trimmed) return '?'

  const chars = Array.from(trimmed)
  const firstChar = chars[0]
  if (firstChar && CJK_REGEX.test(firstChar)) {
    return firstChar
  }

  const words = trimmed.split(/\s+/).filter(Boolean)
  if (words.length >= 2) {
    const first = Array.from(words[0] ?? '')[0] ?? ''
    const second = Array.from(words[1] ?? '')[0] ?? ''
    return `${first}${second}`.toUpperCase() || '?'
  }

  return chars.slice(0, 2).join('').toUpperCase()
}

export interface UserAvatarProps {
  name: string
  src?: string
  size?: AvatarSize
  radius?: AvatarRadius
  className?: string
  fallbackClassName?: string
  textClassName?: string
  accessibilityLabel?: string
}

export function UserAvatar({
  name,
  src,
  size = 'default',
  radius = 'full',
  className,
  fallbackClassName,
  textClassName,
  accessibilityLabel,
}: UserAvatarProps) {
  const initials = getAvatarInitials(name)

  return (
    <Avatar
      size={size}
      radius={radius}
      className={className}
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel ?? name}
    >
      {src ? <AvatarImage src={src} /> : null}
      <AvatarFallback
        className={cn('bg-primary-soft', fallbackClassName)}
        textClassName={cn('text-primary-soft-foreground', textClassName)}
      >
        {initials}
      </AvatarFallback>
    </Avatar>
  )
}
