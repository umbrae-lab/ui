import { useImperativeHandle, useRef, type ComponentProps } from 'react'
import { Search, X } from 'lucide-react'
import { Button } from '@umbrae-lab/ui/components/button'
import { Input } from '@umbrae-lab/ui/components/input'
import { cn } from '@umbrae-lab/ui/lib/utils'

type SearchInputProps = Omit<ComponentProps<typeof Input>, 'type' | 'value' | 'defaultValue'> & {
  value: string
  onClear: () => void
  clearLabel?: string
  variant?: 'default' | 'pill'
}

export function SearchInput({
  ref,
  value,
  onClear,
  variant = 'default',
  clearLabel = '清除搜索',
  className,
  ...props
}: SearchInputProps) {
  const pill = variant === 'pill'
  const input = useRef<HTMLInputElement>(null)
  useImperativeHandle(ref, () => input.current!, [])

  return (
    <div className="relative min-w-0">
      <Search
        className={cn(
          'pointer-events-none absolute top-1/2 size-4 -translate-y-1/2 text-muted-foreground',
          pill ? 'left-3.5' : 'left-3',
        )}
      />
      <Input
        {...props}
        ref={input}
        type="search"
        value={value}
        className={cn(
          'pr-9 pl-9 [&::-webkit-search-cancel-button]:hidden',
          pill &&
            'rounded-full bg-muted/50 pl-10 text-sm shadow-none focus-visible:bg-background focus-visible:ring-ring/25 dark:bg-muted/50 dark:focus-visible:bg-background',
          className,
        )}
      />
      {value && !props.readOnly && (
        <Button
          type="button"
          size="icon-sm"
          variant="ghost"
          className="absolute top-1/2 right-1 size-7 -translate-y-1/2 cursor-pointer rounded-full text-muted-foreground"
          aria-label={clearLabel}
          disabled={props.disabled}
          onClick={() => {
            input.current?.focus()
            onClear()
          }}
        >
          <X className="size-3.5" />
        </Button>
      )}
    </div>
  )
}
