import { useState } from 'react'
import { Skeleton } from '@umbrae-lab/ui/components/skeleton'
import { Button } from '@umbrae-lab/ui/components/button'
import { UserAvatar } from '@umbrae-lab/ui/components/avatar'

export default function Demo() {
  const [loading, setLoading] = useState(true)
  return (
    <div className="grid w-full max-w-sm gap-5">
      <div className="grid gap-4" aria-busy={loading}>
        {(['shimmer', 'pulse', 'none'] as const).map((animation, i) => (
          <div className="flex items-center gap-3" key={animation}>
            <Skeleton animation={animation} loading={loading} className="rounded-full">
              <UserAvatar name="Luna" />
            </Skeleton>
            <div className="grid flex-1 gap-2">
              <Skeleton animation={animation} loading={loading} className="h-5 w-1/2">
                <p className="text-sm font-medium">Luna</p>
              </Skeleton>
              <Skeleton animation={animation} loading={loading} className="h-4 w-3/4">
                <p className="text-xs text-muted-foreground">luna@example.com</p>
              </Skeleton>
            </div>
            <span className="text-xs text-muted-foreground">{['扫光', '明暗渐变', '静态'][i]}</span>
          </div>
        ))}
      </div>
      <Button variant="outline" size="sm" className="justify-self-start" onClick={() => setLoading(!loading)}>
        {loading ? '显示内容' : '重新加载'}
      </Button>
    </div>
  )
}
