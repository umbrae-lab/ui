import * as React from 'react'
import { Avatar as AvatarPrimitive } from 'radix-ui'

import { Skeleton } from '@umbrae-lab/ui/components/skeleton'
import { cn } from '@umbrae-lab/ui/lib/utils'

function AvatarSkeleton({ className }: { className?: string }) {
  return (
    <div role="status" aria-label="正在加载账号信息" className={cn('size-8 shrink-0', className)}>
      <Skeleton className="size-full rounded-full" />
    </div>
  )
}

function Avatar({ className, ...props }: React.ComponentProps<typeof AvatarPrimitive.Root>) {
  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      className={cn('relative flex size-8 shrink-0 overflow-hidden rounded-full', className)}
      {...props}
    />
  )
}

function AvatarImage({ className, ...props }: React.ComponentProps<typeof AvatarPrimitive.Image>) {
  return (
    <AvatarPrimitive.Image data-slot="avatar-image" className={cn('aspect-square size-full', className)} {...props} />
  )
}

function AvatarFallback({ className, ...props }: React.ComponentProps<typeof AvatarPrimitive.Fallback>) {
  return (
    <AvatarPrimitive.Fallback
      data-slot="avatar-fallback"
      className={cn('flex size-full items-center justify-center rounded-full bg-muted', className)}
      {...props}
    />
  )
}

interface UserAvatarProps {
  name: string
  src?: string
  className?: string
  fallbackClassName?: string
}

function UserAvatar({ name, src, className, fallbackClassName }: UserAvatarProps) {
  const initial = Array.from(name.trim())[0]?.toUpperCase() || '?'
  const [failedSrc, setFailedSrc] = React.useState<string>()
  return (
    <Avatar className={className}>
      {src && (
        <AvatarImage
          src={src}
          alt=""
          referrerPolicy="no-referrer"
          onLoadingStatusChange={(status) => setFailedSrc(status === 'error' ? src : undefined)}
        />
      )}
      {src && src !== failedSrc ? (
        <AvatarFallback aria-hidden="true" className="bg-foreground/8 motion-safe:animate-pulse" />
      ) : (
        <AvatarFallback className={cn('bg-primary-soft font-medium text-primary-soft-foreground', fallbackClassName)}>
          {initial}
        </AvatarFallback>
      )}
    </Avatar>
  )
}

export { Avatar, AvatarImage, AvatarFallback, AvatarSkeleton, UserAvatar }
