import { useCallback, useState } from 'react'

export interface UseControllableStateOptions<T> {
  value?: T
  defaultValue: T
  onChange?: (value: T) => void
}

/** Manages state that can be either controlled (`value`) or uncontrolled (`defaultValue`). */
export function useControllableState<T>({
  value,
  defaultValue,
  onChange,
}: UseControllableStateOptions<T>): [T, (next: T | ((prev: T) => T)) => void] {
  const [internalValue, setInternalValue] = useState<T>(defaultValue)
  const isControlled = value !== undefined
  const currentValue = isControlled ? value : internalValue

  const setValue = useCallback(
    (next: T | ((prev: T) => T)) => {
      const resolved = typeof next === 'function' ? (next as (prev: T) => T)(currentValue) : next
      if (!isControlled) {
        setInternalValue(resolved)
      }
      onChange?.(resolved)
    },
    [currentValue, isControlled, onChange],
  )

  return [currentValue, setValue]
}
