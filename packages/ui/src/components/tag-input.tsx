import { useId, useState, type ComponentProps } from 'react'
import { X } from 'lucide-react'
import { Badge } from '@umbrae-lab/ui/components/badge'
import { cn } from '@umbrae-lab/ui/lib/utils'

type TagInputProps = Omit<ComponentProps<'input'>, 'value' | 'defaultValue' | 'onChange' | 'type' | 'list'> & {
  value: readonly string[]
  onValueChange: (value: string[]) => void
  suggestions?: readonly string[]
}

export function TagInput({
  value,
  onValueChange,
  suggestions,
  disabled,
  readOnly,
  className,
  onKeyDown,
  onBlur,
  ...props
}: TagInputProps) {
  const [draft, setDraft] = useState('')
  const listId = useId()
  function add(text: string) {
    const next = new Set([
      ...value,
      ...text
        .trim()
        .split(/[,，\s]+/)
        .filter(Boolean),
    ])
    if (next.size !== value.length) onValueChange([...next])
    setDraft('')
  }
  const remove = (tag: string) => onValueChange(value.filter((item) => item !== tag))
  return (
    <div
      className={cn(
        'flex min-h-9 min-w-0 flex-wrap items-center gap-1.5 rounded-md border border-input bg-background px-2 py-1.5 text-sm focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50 has-disabled:opacity-50 has-aria-invalid:border-destructive',
        className,
      )}
    >
      {value.map((tag) => (
        <Badge key={tag} variant="soft" className="max-w-full shrink">
          <span className="truncate" title={tag}>
            {tag}
          </span>
          {!readOnly && (
            <button aria-label={'移除 ' + tag} type="button" disabled={disabled} onClick={() => remove(tag)}>
              <X className="size-3.5" />
            </button>
          )}
        </Badge>
      ))}
      <input
        {...props}
        disabled={disabled}
        readOnly={readOnly}
        list={suggestions ? listId : undefined}
        className="w-24 min-w-0 flex-1 bg-transparent px-1 outline-none"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={(event) => {
          onBlur?.(event)
          if (!disabled && !readOnly) add(draft)
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event)
          if (event.defaultPrevented || event.nativeEvent.isComposing || readOnly) return
          if (['Enter', ',', '，', ' '].includes(event.key)) {
            event.preventDefault()
            add(draft)
          } else if (event.key === 'Backspace' && !draft && value.length) remove(value[value.length - 1])
        }}
      />
      {suggestions && (
        <datalist id={listId}>
          {suggestions
            .filter((tag) => !value.includes(tag))
            .map((tag) => (
              <option key={tag} value={tag} />
            ))}
        </datalist>
      )}
    </div>
  )
}
