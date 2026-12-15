// Adapted from https://ui.shadcn.com/r/styles/radix-nova/code-block.json (MIT)

import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { WrapText } from 'lucide-react'
import { cn } from '@umbrae-lab/ui/lib/utils'
import { formatJson } from '@umbrae-lab/ui/lib/format-json'
import { useHighlightedCode } from '@umbrae-lab/ui/hooks/use-highlighted-code'
import { CopyButton as CodeBlockCopyButton } from '@umbrae-lab/ui/components/copy-button'
import { ScrollShadow } from '@umbrae-lab/ui/components/scroll-shadow'
import { Tooltip, TooltipContent, TooltipTrigger } from '@umbrae-lab/ui/components/tooltip'

import { Button } from '@umbrae-lab/ui/components/button'

const codeBlockVariants = cva(
  'group/code-block relative flex w-full min-w-0 flex-col overflow-hidden rounded-xl bg-muted p-1 text-sm has-[>[data-slot=code-block-header]]:pt-0 has-[[data-slot=code-block-content]:focus-visible]:ring-3 has-[[data-slot=code-block-content]:focus-visible]:ring-ring/50 data-[size=sm]:text-xs',
  {
    variants: {
      variant: {
        default: 'text-foreground',
        destructive: 'border border-destructive/30 text-destructive dark:border-destructive/40',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
)

function CodeBlockRoot({
  className,
  variant = 'default',
  size = 'default',
  ...props
}: React.ComponentProps<'figure'> & VariantProps<typeof codeBlockVariants> & { size?: 'default' | 'sm' }) {
  return (
    <figure
      data-slot="code-block"
      data-variant={variant}
      data-size={size}
      className={cn(codeBlockVariants({ variant }), className)}
      {...props}
    />
  )
}

function CodeBlockHeader({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="code-block-header"
      className={cn(
        'flex min-w-0 shrink-0 items-center gap-2 px-4 py-2.5 text-muted-foreground group-data-[size=sm]/code-block:px-2.5 group-data-[size=sm]/code-block:py-2 group-data-[variant=destructive]/code-block:text-destructive *:has-[>[data-slot=code-block-title]]:min-w-0',
        className,
      )}
      {...props}
    />
  )
}

function CodeBlockTitle({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="code-block-title"
      className={cn(
        "min-w-0 truncate font-sans text-sm font-medium text-muted-foreground group-data-[size=sm]/code-block:text-xs group-data-[variant=destructive]/code-block:text-destructive [&_svg]:pointer-events-none [&_svg]:inline-block [&_svg]:align-middle [&_svg:not([class*='size-'])]:size-3.5 *:[svg]:me-1.5",
        className,
      )}
      {...props}
    />
  )
}

function CodeBlockActions({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="code-block-actions"
      className={cn(
        '-my-1 ms-auto -me-1.5 flex shrink-0 items-center gap-1 [[data-slot=code-block]>&]:absolute [[data-slot=code-block]>&]:end-2 [[data-slot=code-block]>&]:top-2 [[data-slot=code-block]>&]:z-10 [[data-slot=code-block]>&]:m-0 [[data-slot=code-block]>&]:opacity-0 [[data-slot=code-block]>&]:transition-opacity [[data-slot=code-block]>&]:group-focus-within/code-block:opacity-100 [[data-slot=code-block]>&]:group-hover/code-block:opacity-100 group-data-[size=sm]/code-block:[[data-slot=code-block]>&]:end-1.5 group-data-[size=sm]/code-block:[[data-slot=code-block]>&]:top-1.5 [[data-slot=code-block]>&]:pointer-coarse:opacity-100 [[data-slot=code-block]>&]:*:[button]:bg-background [[data-slot=code-block]>&]:*:[button]:ring-1 [[data-slot=code-block]>&]:*:[button]:ring-foreground/10',
        className,
      )}
      {...props}
    />
  )
}

function CodeBlockContent({
  className,
  children,
  style,
  wrap = false,
  lineNumbers = false,
  startLine = 1,
  ...props
}: React.ComponentProps<'pre'> & {
  wrap?: boolean
  lineNumbers?: boolean
  startLine?: number
}) {
  return (
    <pre
      data-slot="code-block-content"
      data-wrap={wrap || undefined}
      data-numbered={lineNumbers || undefined}
      dir="ltr"
      tabIndex={0}
      style={{ counterReset: `line ${startLine - 1}`, ...style }}
      className={cn(
        'min-h-0 min-w-0 max-h-[65dvh] overflow-auto overscroll-contain rounded-lg bg-card p-4 text-start font-mono text-[13px] leading-6 outline-none group-data-[size=sm]/code-block:p-3 group-data-[size=sm]/code-block:text-xs data-wrap:wrap-anywhere data-wrap:whitespace-pre-wrap',
        className,
      )}
      {...props}
    >
      <code
        data-slot="code-block-code"
        className="grid min-h-lh min-w-max content-start in-data-numbered:grid-cols-[auto_minmax(0,1fr)] in-data-wrap:min-w-0"
      >
        {lineNumbers && typeof children === 'string'
          ? children
              .replace(/\n$/, '')
              .split('\n')
              .map((line, index) => <CodeBlockLine key={index}>{line}</CodeBlockLine>)
          : children}
      </code>
    </pre>
  )
}

const codeBlockLineVariants = cva(
  "relative -mx-4 block min-h-lh px-4 group-data-[size=sm]/code-block:-mx-3 group-data-[size=sm]/code-block:px-3 before:min-w-6 before:font-mono before:text-xs before:leading-[inherit] before:tabular-nums before:text-end before:text-muted-foreground after:absolute after:start-1.5 after:top-0 after:text-muted-foreground after:select-none in-data-numbered:col-span-2 in-data-numbered:grid in-data-numbered:grid-cols-subgrid in-data-numbered:gap-x-3 in-data-numbered:[counter-increment:line] in-data-numbered:before:content-[counter(line)] in-data-numbered:before:select-none in-data-numbered:supports-[content:counter(line)_/_'']:before:content-[counter(line)_/_'']",
  {
    variants: {
      variant: {
        default: '',
        added: "pl-7 bg-success-soft after:text-success-soft-foreground after:content-['+']",
        removed: "pl-7 bg-destructive-soft after:text-destructive-soft-foreground after:content-['−']",
        highlighted: 'bg-primary-soft',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
)

function CodeBlockLine({
  className,
  variant = 'default',
  children,
  ...props
}: React.ComponentProps<'span'> & VariantProps<typeof codeBlockLineVariants>) {
  // 空行在选区中保留换行符。
  const empty =
    children === undefined || children === null || children === '' || (Array.isArray(children) && children.length === 0)

  return (
    <span
      data-slot="code-block-line"
      data-variant={variant}
      className={cn(codeBlockLineVariants({ variant }), className)}
      {...props}
    >
      <span data-slot="code-block-line-content" className="min-w-0">
        {empty ? '\n' : children}
      </span>
    </span>
  )
}

function CodeBlockFooter({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="code-block-footer"
      className={cn(
        'flex min-w-0 shrink-0 items-center gap-2 px-3 pb-3 text-muted-foreground group-data-[size=sm]/code-block:px-2.5 group-data-[size=sm]/code-block:pb-2.5',
        className,
      )}
      {...props}
    />
  )
}

interface SnippetProps {
  code: string
  language?: string
  title?: string
  wrap?: boolean
  lineNumbers?: boolean
}

type CodeBlockProps = React.ComponentProps<typeof CodeBlockRoot> & Partial<SnippetProps>

// 同时支持 shadcn 的组合写法和 code 属性。
function CodeBlock({ code, title, language, wrap, lineNumbers, ...props }: CodeBlockProps) {
  if (code === undefined) return <CodeBlockRoot title={title} {...props} />
  return (
    <CodeBlockRoot {...props}>
      <CodeSnippet code={code} title={title} language={language} wrap={wrap} lineNumbers={lineNumbers} />
    </CodeBlockRoot>
  )
}

function CodeSnippet({ code, title, language = 'text', wrap = false, lineNumbers }: SnippetProps) {
  const [wrapped, setWrapped] = React.useState(wrap)
  const json = React.useMemo(() => (language === 'json' ? formatJson(code) : null), [language, code])
  const text = json ?? code
  const syntax = language === 'json' && !json ? 'text' : language
  const lines = useHighlightedCode(text, syntax)
  const label = title ?? (syntax === 'json' ? 'JSON' : '代码')
  return (
    <>
      <CodeBlockHeader>
        <CodeBlockTitle>{label}</CodeBlockTitle>
        <CodeBlockActions>
          {title && syntax !== 'text' && <span className="mr-1 font-mono text-xs uppercase">{syntax}</span>}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="自动换行"
                aria-pressed={wrapped}
                className="aria-pressed:text-primary"
                onClick={() => setWrapped(!wrapped)}
              >
                <WrapText />
              </Button>
            </TooltipTrigger>
            <TooltipContent>自动换行</TooltipContent>
          </Tooltip>
          <CodeBlockCopyButton value={text} label={'复制' + (title && language === 'json' ? title : '代码')} />
        </CodeBlockActions>
      </CodeBlockHeader>
      <ScrollShadow
        expandable
        expandLabel="查看代码"
        collapseLabel="收起代码"
        className="overflow-hidden rounded-lg bg-card"
      >
        <CodeBlockContent
          aria-label={label}
          wrap={wrapped}
          lineNumbers={lineNumbers}
          className="max-h-none overscroll-y-auto"
        >
          {syntax === 'text' && !lineNumbers
            ? text
            : lines.map((line, index) => (
                <CodeBlockLine key={index}>
                  {line}
                  {/* 浏览器选区在块级行间自动换行，仅空行需要可见的换行符。 */}
                  {index < lines.length - 1 && <span hidden={line.length > 0}>{'\n'}</span>}
                </CodeBlockLine>
              ))}
        </CodeBlockContent>
      </ScrollShadow>
    </>
  )
}

export {
  CodeBlock,
  CodeBlockHeader,
  CodeBlockTitle,
  CodeBlockActions,
  CodeBlockCopyButton,
  CodeBlockContent,
  CodeBlockLine,
  CodeBlockFooter,
}
