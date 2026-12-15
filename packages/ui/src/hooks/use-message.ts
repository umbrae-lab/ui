import { type ReactNode, useMemo } from 'react'
import { useToast } from '@umbrae-lab/ui/components/toast'

export function useMessage() {
  const notify = useToast()
  return useMemo(
    () => ({
      success: (title: string) => notify({ title, variant: 'success' }),
      info: (title: string) => notify({ title }),
      warning: (title: string) => notify({ title, variant: 'warning' }),
      error: (title: string, description?: ReactNode) => notify({ title, description, variant: 'error' }),
    }),
    [notify],
  )
}
