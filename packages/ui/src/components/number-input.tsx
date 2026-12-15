import { useState, type ComponentProps, type ReactNode } from 'react'
import { ChevronDown, ChevronUp } from 'lucide-react'
import { clampNumber, numericAttribute, stepNumber } from '@umbrae-lab/ui/lib/number-input'
import { cn } from '@umbrae-lab/ui/lib/utils'

type NumberInputProps = Omit<ComponentProps<'input'>, 'value' | 'type' | 'defaultValue' | 'onChange' | 'size'> & {
  value?: number
  onValueChange: (value: number | undefined) => void
  unit?: ReactNode
  size?: 'sm' | 'default' | 'lg' | number
}

export function NumberInput({
  value,
  onValueChange,
  unit,
  className,
  size = 'default',
  min,
  max,
  step,
  disabled,
  readOnly,
  onBlur,
  onKeyDown,
  onWheel,
  ...props
}: NumberInputProps) {
  const [draft, setDraft] = useState<string>()
  const lower = numericAttribute(min, -Infinity)
  const upper = numericAttribute(max, Infinity)
  const increment = numericAttribute(step, 1)
  const current = draft === undefined ? value : draft === '' ? undefined : Number(draft)

  function adjust(direction: 1 | -1) {
    if (disabled || readOnly) return
    const next = stepNumber(current, direction * (increment > 0 ? increment : 1), lower, upper)
    setDraft(undefined)
    if (next !== value && Number.isFinite(next)) onValueChange(next)
  }

  return (
    <div data-slot="number-input" className={cn('flex min-w-0 items-center gap-2', className)}>
      <div
        data-size={typeof size === 'number' ? 'default' : size}
        className={cn(
          'flex min-w-0 flex-1 items-stretch overflow-hidden rounded-md border border-input bg-background shadow-xs dark:bg-input/30',
          'data-[size=sm]:h-8 data-[size=default]:h-9 data-[size=lg]:h-10',
          'focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50 motion-safe:transition-[border-color,box-shadow]',
          'has-aria-invalid:border-destructive has-aria-invalid:ring-destructive/20 dark:has-aria-invalid:ring-destructive/40',
          disabled && 'cursor-not-allowed opacity-50',
        )}
      >
        <input
          {...props}
          data-slot="input"
          type="number"
          size={typeof size === 'number' ? size : undefined}
          min={min}
          max={max}
          step={step}
          disabled={disabled}
          readOnly={readOnly}
          value={draft ?? value ?? ''}
          onChange={(event) => {
            const input = event.currentTarget
            setDraft(input.value)
            if (input.validity.badInput) return
            const next = input.valueAsNumber
            if (input.value === '') onValueChange(undefined)
            else if (next >= lower && next <= upper && next !== value) onValueChange(next)
          }}
          onBlur={(event) => {
            const next = event.currentTarget.valueAsNumber
            setDraft(undefined)
            if (!readOnly && !disabled && Number.isFinite(next)) {
              const bounded = clampNumber(next, lower, upper)
              if (bounded !== value) onValueChange(bounded)
            }
            onBlur?.(event)
          }}
          onKeyDown={(event) => {
            onKeyDown?.(event)
            if (event.defaultPrevented || event.nativeEvent.isComposing) return
            if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
              event.preventDefault()
              adjust(event.key === 'ArrowUp' ? 1 : -1)
            } else if (event.key === 'Enter') {
              event.currentTarget.blur()
            }
          }}
          onWheel={(event) => {
            onWheel?.(event)
            if (!event.defaultPrevented) event.currentTarget.blur()
          }}
          className="min-w-0 flex-1 bg-transparent px-3 text-base font-medium tabular-nums outline-none [appearance:textfield] placeholder:text-muted-foreground disabled:cursor-not-allowed md:text-sm [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        />
        <div
          className={cn(
            'grid shrink-0 grid-rows-2 divide-y border-s border-input bg-muted/60',
            size === 'sm' ? 'w-7' : 'w-9',
          )}
        >
          {([1, -1] as const).map((direction) => {
            const Icon = direction === 1 ? ChevronUp : ChevronDown
            const atLimit = current != null && (direction === 1 ? current >= upper : current <= lower)
            return (
              <button
                key={direction}
                type="button"
                tabIndex={-1}
                aria-label={direction === 1 ? '增加数值' : '减少数值'}
                disabled={disabled || readOnly || atLimit}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => adjust(direction)}
                className="flex min-h-0 cursor-pointer items-center justify-center text-muted-foreground motion-safe:transition-colors enabled:hover:bg-primary-soft enabled:hover:text-primary-soft-foreground enabled:active:bg-primary-border disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Icon className="size-3.5" />
              </button>
            )
          })}
        </div>
      </div>
      {unit != null && <span className="shrink-0 text-sm text-muted-foreground">{unit}</span>}
    </div>
  )
}
