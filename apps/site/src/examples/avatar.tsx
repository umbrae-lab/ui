import { AvatarSkeleton, UserAvatar } from '@umbrae-lab/ui/components/avatar'

export default function Demo() {
  return (
    <div className="flex items-center gap-3">
      <UserAvatar name="Olivia" src="/1494790108377-be9c29b29330.jpg" className="size-12" />
      <UserAvatar name="Luna" className="size-10" />
      <UserAvatar name="月" />
      <AvatarSkeleton />
    </div>
  )
}
