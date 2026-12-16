import { useCallback, useEffect, useRef, useState } from 'react'

export interface UseClipboardOptions {
  /** Duration in ms before `copied` resets to `false`. */
  resetAfterMs?: number
  /** Optional callback fired after a successful copy. */
  onCopy?: (value: string) => void
}

export interface UseClipboardResult {
  copied: boolean
  copy: (value: string) => Promise<boolean>
  reset: () => void
}

/** Copies text to the clipboard with automatic status reset and cleanup. */
export function useClipboard({
  resetAfterMs = 2000,
  onCopy,
}: UseClipboardOptions = {}): UseClipboardResult {
  const [copied, setCopied] = useState(false)
  const timerRef = useRef<number | null>(null)

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null && typeof window !== 'undefined') {
      window.clearTimeout(timerRef.current)
      timerRef.current = null
    }
  }, [])

  const reset = useCallback(() => {
    clearTimer()
    setCopied(false)
  }, [clearTimer])

  const copy = useCallback(
    async (value: string) => {
      try {
        if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(value)
        }
        setCopied(true)
        onCopy?.(value)
        clearTimer()
        if (typeof window !== 'undefined' && resetAfterMs > 0) {
          timerRef.current = window.setTimeout(() => {
            setCopied(false)
            timerRef.current = null
          }, resetAfterMs)
        }
        return true
      } catch {
        setCopied(false)
        return false
      }
    },
    [clearTimer, onCopy, resetAfterMs],
  )

  useEffect(() => clearTimer, [clearTimer])

  return { copied, copy, reset }
}
