import { Mail } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button } from '@umbrae-lab/ui/components/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@umbrae-lab/ui/components/tooltip'
import { cn } from '@umbrae-lab/ui/lib/utils'

export function GitHubIcon() {
  return (
    <svg className="size-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .3a12 12 0 0 0-3.8 23.38c.6.11.82-.26.82-.58v-2.24c-3.34.73-4.04-1.41-4.04-1.41-.55-1.39-1.34-1.76-1.34-1.76-1.09-.74.08-.73.08-.73 1.21.09 1.84 1.24 1.84 1.24 1.07 1.83 2.81 1.3 3.5.99.1-.77.42-1.3.76-1.6-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.13-.3-.54-1.52.11-3.17 0 0 1.01-.32 3.3 1.23a11.56 11.56 0 0 1 6 0c2.29-1.55 3.3-1.23 3.3-1.23.65 1.65.24 2.87.12 3.17.77.84 1.23 1.91 1.23 3.22 0 4.61-2.81 5.62-5.48 5.92.43.37.81 1.1.81 2.22v3.3c0 .32.22.7.83.58A12 12 0 0 0 12 .3Z" />
    </svg>
  )
}

function FooterLink({
  href,
  label,
  children,
}: {
  href: string
  label: string
  children: ReactNode
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button asChild variant="ghost" size="icon-lg" className="rounded-full">
          <a
            href={href}
            aria-label={label}
            target={href.startsWith('https:') ? '_blank' : undefined}
            rel="noreferrer"
          >
            {children}
          </a>
        </Button>
      </TooltipTrigger>
      <TooltipContent sideOffset={6}>{label}</TooltipContent>
    </Tooltip>
  )
}

interface SiteFooterProps {
  owner: string
  email?: string
  githubUrl?: string
  className?: string
  contactLabel?: string
}

export function SiteFooter({
  owner,
  email,
  githubUrl,
  className,
  contactLabel = '联系我们',
}: SiteFooterProps) {
  return (
    <footer
      data-slot="site-footer"
      className={cn(
        'flex w-full shrink-0 items-center gap-1 py-6 text-sm text-(color:--footer-foreground)',
        className,
      )}
    >
      <span className="mr-auto text-balance">
        © {new Date().getFullYear()} {owner}
      </span>
      {email && (
        <FooterLink href={`mailto:${email}`} label={contactLabel}>
          <Mail className="size-5" aria-hidden="true" />
        </FooterLink>
      )}
      {githubUrl && (
        <FooterLink href={githubUrl} label="GitHub">
          <GitHubIcon />
        </FooterLink>
      )}
    </footer>
  )
}
