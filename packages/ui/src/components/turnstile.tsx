import { useEffect, useRef, useState } from 'react'

interface TurnstileApi {
  render(
    container: HTMLElement,
    options: {
      sitekey: string
      action: string
      theme: 'light' | 'dark'
      size: 'flexible'
      appearance: 'interaction-only' | 'always'
      retry: 'never'
      'response-field': false
      callback: (token: string) => void
      'error-callback': () => void
      'expired-callback': () => void
      'timeout-callback': () => void
    },
  ): string
  remove(id: string): void
}

let scriptReady: Promise<TurnstileApi> | undefined

function loadScript() {
  const browser = window as Window & { turnstile?: TurnstileApi }
  if (browser.turnstile) return Promise.resolve(browser.turnstile)
  if (scriptReady) return scriptReady
  scriptReady = new Promise<TurnstileApi>((resolve, reject) => {
    const script = document.createElement('script')
    const fail = () => {
      window.clearTimeout(timer)
      script.remove()
      scriptReady = undefined
      reject(new Error('人机验证加载失败，请检查网络后重试'))
    }
    const timer = window.setTimeout(fail, 15000)
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
    script.async = true
    script.onerror = fail
    script.onload = () => {
      window.clearTimeout(timer)
      if (browser.turnstile) resolve(browser.turnstile)
      else fail()
    }
    document.head.append(script)
  })
  return scriptReady
}

interface TurnstileProps {
  siteKey: string
  action: string
  appearance?: 'interaction-only' | 'always'
  onVerify: (token: string) => void
  onError: (error: Error) => void
}

export function Turnstile({
  siteKey,
  action,
  appearance = 'interaction-only',
  onVerify,
  onError,
}: TurnstileProps) {
  const container = useRef<HTMLDivElement>(null)
  const callbacks = useRef({ onVerify, onError })
  useEffect(() => {
    callbacks.current = { onVerify, onError }
  }, [onVerify, onError])

  useEffect(() => {
    let active = true
    let remove: (() => void) | undefined
    const fail = () => {
      if (active) callbacks.current.onError(new Error('人机验证未完成，请重试'))
    }
    const timer = window.setTimeout(fail, 120000)
    loadScript()
      .then((api) => {
        if (!active || !container.current) return
        const id = api.render(container.current, {
          sitekey: siteKey,
          action,
          appearance,
          size: 'flexible',
          theme: document.documentElement.classList.contains('dark') ? 'dark' : 'light',
          retry: 'never',
          'response-field': false,
          callback: (token) => {
            window.clearTimeout(timer)
            if (active) callbacks.current.onVerify(token)
          },
          'error-callback': fail,
          'expired-callback': fail,
          'timeout-callback': fail,
        })
        remove = () => api.remove(id)
      })
      .catch(() => {
        if (active) callbacks.current.onError(new Error('人机验证加载失败，请检查网络后重试'))
      })
    return () => {
      active = false
      window.clearTimeout(timer)
      remove?.()
    }
  }, [siteKey, action, appearance])

  return <div className="w-full min-w-0" ref={container} />
}

// 每次提交按需获取站点密钥，令牌仅交给发起本次操作的调用者。
export function useTurnstile<Action extends string>(
  action: Action,
  getSiteKey: (action: Action) => Promise<string>,
) {
  const [challenge, setChallenge] = useState<TurnstileProps>()
  const [pending, setPending] = useState(false)
  const current = useRef<AbortController | null>(null)
  useEffect(() => () => current.current?.abort(), [])

  const verify = async () => {
    if (current.current) throw new Error('正在进行人机验证')
    const controller = new AbortController()
    current.current = controller
    setPending(true)
    try {
      const siteKey = await getSiteKey(action)
      controller.signal.throwIfAborted()
      if (!siteKey) return ''
      return await new Promise<string>((resolve, reject) => {
        controller.signal.addEventListener('abort', () => reject(controller.signal.reason), {
          once: true,
        })
        setChallenge({ siteKey, action, onVerify: resolve, onError: reject })
      })
    } finally {
      current.current = null
      setChallenge(undefined)
      setPending(false)
    }
  }
  return { verify, pending, widget: challenge ? <Turnstile {...challenge} /> : null }
}
