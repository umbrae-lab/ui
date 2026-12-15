import { useState } from 'react'
import { Turnstile } from '@umbrae-lab/ui/components/turnstile'
import { Button } from '@umbrae-lab/ui/components/button'

export default function Demo() {
  const [status, setStatus] = useState('')
  return (
    <div className="grid w-full max-w-xs gap-3">
      {status === 'pending' ? (
        <Turnstile
          siteKey="1x00000000000000000000AA"
          action="demo"
          appearance="always"
          onVerify={() => setStatus('验证通过')}
          onError={(error) => setStatus(error.message)}
        />
      ) : (
        <Button variant="outline" onClick={() => setStatus('pending')}>
          体验人机验证
        </Button>
      )}
      <p role="status" className="text-sm text-muted-foreground">
        {status === 'pending' ? '正在验证…' : status}
      </p>
    </div>
  )
}
