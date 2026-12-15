import * as React from 'react'
import { OTPInput, OTPInputContext } from 'input-otp'
import { cn } from '@umbrae-lab/ui/lib/utils'

export { REGEXP_ONLY_DIGITS, REGEXP_ONLY_CHARS, REGEXP_ONLY_DIGITS_AND_CHARS } from 'input-otp'

type Variant = 'primary' | 'secondary'
const SlotStyle = React.createContext<{ variant: Variant; invalid: boolean }>({ variant: 'primary', invalid: false })

function InputOTP({
  className,
  containerClassName,
  variant = 'primary',
  ...props
}: React.ComponentProps<typeof OTPInput> & { variant?: Variant }) {
  const invalid = props['aria-invalid'] === true || props['aria-invalid'] === 'true'
  return (
    <SlotStyle value={{ variant, invalid }}>
      <OTPInput
        data-slot="input-otp"
        containerClassName={cn(
          'flex w-fit min-w-0 max-w-full items-center gap-2 has-disabled:opacity-50',
          containerClassName,
        )}
        className={cn('disabled:cursor-not-allowed', className)}
        {...props}
      />
    </SlotStyle>
  )
}

function InputOTPGroup({ className, ...props }: React.ComponentProps<'div'>) {
  return <div data-slot="input-otp-group" className={cn('flex min-w-0 items-center gap-2', className)} {...props} />
}

function InputOTPSlot({ index, className, ...props }: React.ComponentProps<'div'> & { index: number }) {
  const { variant, invalid } = React.useContext(SlotStyle)
  const { slots, isHovering } = React.useContext(OTPInputContext)
  const { char, hasFakeCaret, isActive, placeholderChar } = slots[index] ?? {}

  const hovered = isHovering && !isActive && !char
  return (
    <div
      data-slot="input-otp-slot"
      data-active={isActive}
      data-filled={!!char}
      data-invalid={invalid}
      aria-hidden="true"
      className={cn(
        'relative flex h-10 w-9.5 min-w-0 flex-auto items-center justify-center rounded-md border text-lg leading-6 font-semibold tabular-nums',
        'motion-safe:transition-[background-color,border-color,box-shadow] motion-safe:duration-150',
        variant === 'primary'
          ? ['border-input shadow-xs', hovered ? 'bg-accent' : 'bg-background dark:bg-card']
          : ['border-transparent', hovered ? 'bg-foreground/10' : 'bg-muted'],
        isActive && 'z-10 ring-2 ring-ring ring-offset-2 ring-offset-background',
        invalid && 'border-destructive ring-destructive',
        className,
      )}
      {...props}
    >
      {char ? (
        <span
          key={char}
          className="origin-bottom motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-80 motion-safe:slide-in-from-bottom-2 motion-safe:duration-200"
        >
          {char}
        </span>
      ) : (
        <span className="text-muted-foreground">{placeholderChar}</span>
      )}
      {hasFakeCaret && (
        <span className="absolute h-4 w-0.5 rounded-full bg-muted-foreground motion-safe:animate-caret-blink" />
      )}
    </div>
  )
}

function InputOTPSeparator({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="input-otp-separator"
      role="separator"
      className={cn('h-0.5 w-1.5 shrink-0 rounded-full bg-muted-foreground/50', className)}
      {...props}
    />
  )
}

export { InputOTP, InputOTPGroup, InputOTPSlot, InputOTPSeparator }
