import { useState, type ComponentProps } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { Button } from '@umbrae-lab/ui/components/button'
import { Input } from '@umbrae-lab/ui/components/input'
import { cn } from '@umbrae-lab/ui/lib/utils'

export function PasswordInput({ className, ...props }: Omit<ComponentProps<'input'>, 'type'>) {
  const [visible, setVisible] = useState(false)

  return (
    <div className="relative">
      <Input type={visible ? 'text' : 'password'} className={cn('pr-10', className)} {...props} />
      <Button
        variant="ghost"
        size="icon"
        type="button"
        className="absolute inset-y-0 right-0 h-full w-10 rounded-l-none rounded-r-md text-muted-foreground"
        onClick={() => setVisible((value) => !value)}
        disabled={props.disabled}
        aria-label={visible ? '隐藏密码' : '显示密码'}
        aria-pressed={visible}
      >
        {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      </Button>
    </div>
  )
}
