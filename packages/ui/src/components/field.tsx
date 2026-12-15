import type { ReactNode } from 'react'
import { Label } from '@umbrae-lab/ui/components/label'

interface FieldProps {
  id: string
  label: ReactNode
  error?: string
  /** 显示在标签右侧，例如“忘记密码”。 */
  action?: ReactNode
  children: ReactNode
}

export function Field({ id, label, error, action, children }: FieldProps) {
  return (
    <div className="grid gap-2">
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor={id}>{label}</Label>
        {action}
      </div>
      {children}
      {error && (
        <p id={`${id}-error`} className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}
