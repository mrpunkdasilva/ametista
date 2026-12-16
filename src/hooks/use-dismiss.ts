import { useEffect, type RefObject } from 'react'

export interface UseDismissOptions {
  enabled?: boolean
  onDismiss: () => void
  escapeKey?: boolean
  outsideClick?: boolean
}

/** Invokes `onDismiss` when pressing Escape or clicking outside `ref`. */
export function useDismiss(
  ref: RefObject<HTMLElement | null>,
  { enabled = true, onDismiss, escapeKey = true, outsideClick = true }: UseDismissOptions,
) {
  useEffect(() => {
    if (!enabled || typeof document === 'undefined') return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (escapeKey && event.key === 'Escape') {
        onDismiss()
      }
    }

    const handleMouseDown = (event: MouseEvent) => {
      if (outsideClick && ref.current && !ref.current.contains(event.target as Node)) {
        onDismiss()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    document.addEventListener('mousedown', handleMouseDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('mousedown', handleMouseDown)
    }
  }, [enabled, escapeKey, outsideClick, onDismiss, ref])
}
