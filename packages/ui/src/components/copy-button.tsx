import { type ReactNode, useEffect, useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { Button } from '@umbrae-lab/ui/components/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@umbrae-lab/ui/components/tooltip'

export function CopyButton({
  value,
  label = '复制',
  children,
}: {
  value: string
  label?: string
  children?: ReactNode
}) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(false), 1500)
    return () => window.clearTimeout(timer)
  }, [copied])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        {children ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="-ml-1.5 h-7 gap-1.5 px-1.5 font-mono text-sm font-normal"
            onClick={() => void copy()}
            aria-label={label}
          >
            <span>{children}</span>
            {copied ? <Check className="size-3.5 text-success" /> : <Copy className="size-3.5 text-muted-foreground" />}
          </Button>
        ) : (
          <Button type="button" variant="ghost" size="icon-sm" onClick={() => void copy()} aria-label={label}>
            {copied ? <Check className="text-success" /> : <Copy />}
          </Button>
        )}
      </TooltipTrigger>
      <TooltipContent>{copied ? '已复制' : label}</TooltipContent>
    </Tooltip>
  )
}
