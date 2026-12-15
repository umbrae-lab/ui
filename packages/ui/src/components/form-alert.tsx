import type { ReactNode } from 'react'
import { CircleAlert, CircleCheck, Info, TriangleAlert, type LucideIcon } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@umbrae-lab/ui/components/alert'

type FormAlertVariant = 'default' | 'destructive' | 'success' | 'warning'

const icons: Record<FormAlertVariant, LucideIcon> = {
  default: Info,
  destructive: CircleAlert,
  success: CircleCheck,
  warning: TriangleAlert,
}

interface FormAlertProps {
  variant?: FormAlertVariant
  title: ReactNode
  description?: ReactNode
}

export function FormAlert({ variant = 'default', title, description }: FormAlertProps) {
  const Icon = icons[variant]
  return (
    <Alert variant={variant}>
      <Icon />
      <AlertTitle className="line-clamp-none">{title}</AlertTitle>
      {description && <AlertDescription className="break-words">{description}</AlertDescription>}
    </Alert>
  )
}
