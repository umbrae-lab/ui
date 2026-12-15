import { useId } from 'react'
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
  REGEXP_ONLY_DIGITS,
} from '@umbrae-lab/ui/components/input-otp'
import { Label } from '@umbrae-lab/ui/components/label'

export default function Demo() {
  const id = useId()
  return (
    <div className="grid min-w-0 gap-6">
      <div className="grid gap-3">
        <Label htmlFor={id}>六位验证码</Label>
        <InputOTP
          id={id}
          maxLength={6}
          pattern={REGEXP_ONLY_DIGITS}
          pasteTransformer={(text) => text.replace(/[\s-]/g, '')}
        >
          <InputOTPGroup>
            <InputOTPSlot index={0} />
            <InputOTPSlot index={1} />
            <InputOTPSlot index={2} />
          </InputOTPGroup>
          <InputOTPSeparator />
          <InputOTPGroup>
            <InputOTPSlot index={3} />
            <InputOTPSlot index={4} />
            <InputOTPSlot index={5} />
          </InputOTPGroup>
        </InputOTP>
      </div>
      <div className="grid gap-3">
        <Label htmlFor={id + '-short'}>四位验证码</Label>
        <InputOTP id={id + '-short'} maxLength={4} variant="secondary" pattern={REGEXP_ONLY_DIGITS}>
          <InputOTPGroup>
            {[0, 1, 2, 3].map((index) => (
              <InputOTPSlot key={index} index={index} />
            ))}
          </InputOTPGroup>
        </InputOTP>
      </div>
    </div>
  )
}
