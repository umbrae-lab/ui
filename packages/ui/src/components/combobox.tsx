import { useEffect, useId, useState } from 'react'
import { Check, ChevronsUpDown, X } from 'lucide-react'
import { Button } from '@umbrae-lab/ui/components/button'
import { Input } from '@umbrae-lab/ui/components/input'
import { Popover, PopoverContent, PopoverTrigger } from '@umbrae-lab/ui/components/popover'
import { ScrollArea } from '@umbrae-lab/ui/components/scroll-area'
import { Spinner } from '@umbrae-lab/ui/components/skeleton'
import { cn } from '@umbrae-lab/ui/lib/utils'

export interface ComboboxProps<T extends string | number> {
  options: readonly { value: T; label: string; disabled?: boolean }[]
  value?: T
  onValueChange: (value: T) => void
  onClear?: () => void
  onSearchChange?: (query: string) => void
  placeholder?: string
  loading?: boolean
  disabled?: boolean
  id?: string
  className?: string
}

export function Combobox<T extends string | number>({
  options,
  value,
  onValueChange,
  onClear,
  onSearchChange,
  placeholder = '请选择',
  loading,
  disabled,
  id,
  className,
}: ComboboxProps<T>) {
  const listId = useId()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [cursor, setCursor] = useState(0)
  const selected = options.find((item) => item.value === value)
  const filtered = options.filter((item) => item.label.toLowerCase().includes(query.trim().toLowerCase()))
  const enabled = filtered.filter((item) => !item.disabled)
  const current = enabled[cursor] ?? enabled[0]
  const optionId = (index: number) => listId + '-' + index
  const activeId = current ? optionId(filtered.indexOf(current)) : undefined

  useEffect(() => {
    if (open && activeId) document.getElementById(activeId)?.scrollIntoView({ block: 'nearest' })
  }, [open, activeId, query])

  function choose(next: T) {
    onValueChange(next)
    setOpen(false)
  }

  return (
    <div className={cn('relative min-w-0', className)}>
      <Popover
        open={open}
        onOpenChange={(next) => {
          if (next) {
            setQuery('')
            onSearchChange?.('')
            setCursor(
              Math.max(
                0,
                options.filter((item) => !item.disabled).findIndex((item) => item.value === value),
              ),
            )
          }
          setOpen(next)
        }}
      >
        <PopoverTrigger asChild>
          <Button
            id={id}
            type="button"
            variant="outline"
            disabled={disabled || loading}
            className={cn(
              'w-full min-w-0 justify-between rounded-md font-normal',
              onClear && value !== undefined && 'pr-10!',
            )}
          >
            <span className={cn('truncate', !selected && 'text-muted-foreground')}>
              {selected?.label ?? placeholder}
            </span>
            {loading ? <Spinner /> : <ChevronsUpDown className="text-muted-foreground" />}
          </Button>
        </PopoverTrigger>
        <PopoverContent
          align="start"
          aria-label={placeholder}
          className="w-(--radix-popover-trigger-width) min-w-48 p-1.5"
        >
          <Input
            role="combobox"
            autoComplete="off"
            autoFocus
            aria-label="搜索选项"
            aria-controls={listId}
            aria-expanded
            aria-autocomplete="list"
            aria-activedescendant={activeId}
            placeholder="搜索选项…"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              onSearchChange?.(event.target.value)
              setCursor(0)
            }}
            onKeyDown={(event) => {
              if (event.nativeEvent.isComposing || !current) return
              if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                event.preventDefault()
                setCursor(
                  (enabled.indexOf(current) + (event.key === 'ArrowDown' ? 1 : -1) + enabled.length) % enabled.length,
                )
              } else if (event.key === 'Enter') {
                event.preventDefault()
                choose(current.value)
              }
            }}
          />
          <ScrollArea className="mt-1 max-h-56" viewportProps={{ id: listId, role: 'listbox', 'aria-label': placeholder }}>
            {filtered.map((item, index) => (
              <div
                role="option"
                id={optionId(index)}
                key={item.value}
                aria-selected={item === selected}
                aria-disabled={item.disabled}
                onClick={() => {
                  if (!item.disabled) choose(item.value)
                }}
                className={cn(
                  'flex cursor-pointer items-center justify-between gap-2 rounded-sm px-2 py-2 text-sm wrap-anywhere hover:bg-accent aria-disabled:pointer-events-none aria-disabled:opacity-50',
                  item === current && 'bg-muted',
                )}
              >
                {item.label}
                {item === selected && <Check className="size-4 shrink-0 text-primary" />}
              </div>
            ))}
          </ScrollArea>
          {!filtered.length && (
            <p role="status" className="p-4 text-center text-sm text-muted-foreground">
              暂无匹配项
            </p>
          )}
        </PopoverContent>
      </Popover>
      {onClear && value !== undefined && (
        <Button
          type="button"
          aria-label="清除选择"
          variant="ghost"
          size="icon-sm"
          className="absolute top-1/2 right-1 size-7 -translate-y-1/2"
          disabled={disabled || loading}
          onClick={onClear}
        >
          <X />
        </Button>
      )}
    </div>
  )
}
