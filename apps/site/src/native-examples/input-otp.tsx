import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from '@umbrae-lab/ui-native/components/input-otp'
import { useState } from 'react'
import { Pressable, Text, View } from 'react-native'

export default function Demo() {
  const [code, setCode] = useState('')
  const [verifiedCode, setVerifiedCode] = useState<string | null>(null)

  const handleChange = (next: string) => {
    setCode(next)
    if (next.length < 6) {
      setVerifiedCode(null)
    }
  }

  const handleReset = () => {
    setCode('')
    setVerifiedCode(null)
  }

  return (
    <View className="w-full max-w-xs items-center gap-3.5">
      <Text className="text-center text-xs text-muted-foreground">
        输入另一台 LunaBox 设备上显示的 6 位配对码
      </Text>

      <InputOTP
        maxLength={6}
        value={code}
        onChange={handleChange}
        onComplete={(completed) => setVerifiedCode(completed)}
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

      {verifiedCode ? (
        <View className="w-full flex-row items-center justify-between rounded-2xl bg-success-soft px-3.5 py-2.5">
          <Text className="text-xs font-medium text-success-soft-foreground">
            配对码 {verifiedCode} 已校验通过
          </Text>
          <Pressable onPress={handleReset}>
            <Text className="text-xs font-semibold text-success-soft-foreground">重置</Text>
          </Pressable>
        </View>
      ) : (
        <Text className="text-xs text-muted-foreground">已输入 {code.length} / 6 位</Text>
      )}
    </View>
  )
}
