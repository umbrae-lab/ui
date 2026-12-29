import { useCallback, useRef, useState } from 'react'

export interface UseControllableStateParams<T> {
  value?: T
  defaultValue: T
  onChange?: (next: T) => void
}

/** 统一受控与非受控状态，语义对齐 Radix / HeroUI Native。 */
export function useControllableState<T>({
  value,
  defaultValue,
  onChange,
}: UseControllableStateParams<T>): [T, (next: T | ((prev: T) => T)) => void] {
  const [internal, setInternal] = useState<T>(defaultValue)
  const isControlled = value !== undefined
  const current = isControlled ? value : internal
  const currentRef = useRef(current)
  currentRef.current = current
  const onChangeRef = useRef(onChange)
  onChangeRef.current = onChange

  const setValue = useCallback(
    (next: T | ((prev: T) => T)) => {
      const resolved =
        typeof next === 'function' ? (next as (prev: T) => T)(currentRef.current) : next
      if (Object.is(resolved, currentRef.current)) return
      if (!isControlled) {
        setInternal(resolved)
      }
      onChangeRef.current?.(resolved)
    },
    [isControlled],
  )

  return [current, setValue]
}
