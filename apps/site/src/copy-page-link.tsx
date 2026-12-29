import { useEffect, useState } from 'react'
import { Check, Link2 } from 'lucide-react'
import { Button } from '@umbrae-lab/ui/components/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@umbrae-lab/ui/components/tooltip'

export function CopyPageLinkButton() {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(false), 1500)
    return () => window.clearTimeout(timer)
  }, [copied])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className="shrink-0 text-muted-foreground hover:text-foreground"
          onClick={() => void copy()}
          aria-label={copied ? '已复制页面链接' : '复制页面链接'}
        >
          {copied ? <Check className="text-success" /> : <Link2 />}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{copied ? '已复制链接' : '复制页面链接'}</TooltipContent>
    </Tooltip>
  )
}
