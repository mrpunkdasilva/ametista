import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { Snackbar, type SnackbarTone } from '../components/snackbar/snackbar'
import { Box, Stack } from '../primitives'

const DEFAULT_DURATION_MS = 4000
const DEFAULT_MAX_TOASTS = 5

export interface ToastOptions {
  /** Optional custom identifier; when matching an active toast, replaces it. */
  id?: string
  /** Text message displayed inside the snackbar. */
  message: string
  /** Optional action element rendered next to the message. */
  action?: ReactNode
  /** Visual and ARIA live-region tone. */
  tone?: SnackbarTone
  /** Auto-dismiss delay in ms. Defaults to 4000; pass `0` to disable auto-dismiss. */
  durationMs?: number
}

export interface ToastItem extends Omit<ToastOptions, 'id' | 'durationMs'> {
  id: string
  durationMs: number
}

export interface ToastContextValue {
  /** Currently active toasts in display order. */
  toasts: ToastItem[]
  /** Enqueues a toast notification and returns its identifier. */
  toast: (options: ToastOptions) => string
  /** Dismisses a specific toast by identifier. */
  dismiss: (id: string) => void
  /** Dismisses all active toasts and cancels pending timers. */
  clear: () => void
}

export interface ToastProviderProps {
  children: ReactNode
  /** Default auto-dismiss duration in ms. Defaults to 4000; `0` disables auto-dismiss. */
  defaultDurationMs?: number
  /** Maximum number of visible toasts in the stack. Defaults to 5. */
  maxToasts?: number
}

const ToastContext = createContext<ToastContextValue | null>(null)

/** Manages a global queue of snackbar notifications and renders them in a bottom-right stack. */
export function ToastProvider({
  children,
  defaultDurationMs = DEFAULT_DURATION_MS,
  maxToasts = DEFAULT_MAX_TOASTS,
}: ToastProviderProps) {
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map())
  const counterRef = useRef(0)

  const clearTimer = useCallback((id: string) => {
    const timer = timersRef.current.get(id)
    if (timer !== undefined) {
      clearTimeout(timer)
      timersRef.current.delete(id)
    }
  }, [])

  const dismiss = useCallback(
    (id: string) => {
      clearTimer(id)
      setToasts((prev) => prev.filter((item) => item.id !== id))
    },
    [clearTimer],
  )

  const clear = useCallback(() => {
    timersRef.current.forEach((timer) => clearTimeout(timer))
    timersRef.current.clear()
    setToasts([])
  }, [])

  const toast = useCallback(
    (options: ToastOptions) => {
      const id = options.id ?? `am-toast-${++counterRef.current}`
      const durationMs = options.durationMs ?? defaultDurationMs

      clearTimer(id)

      const nextItem: ToastItem = {
        id,
        message: options.message,
        action: options.action,
        tone: options.tone ?? 'default',
        durationMs,
      }

      setToasts((prev) => {
        const exists = prev.some((item) => item.id === id)
        const updated = exists
          ? prev.map((item) => (item.id === id ? nextItem : item))
          : [...prev, nextItem]

        if (maxToasts > 0 && updated.length > maxToasts) {
          const evicted = updated.slice(0, updated.length - maxToasts)
          evicted.forEach((item) => clearTimer(item.id))
          return updated.slice(updated.length - maxToasts)
        }

        return updated
      })

      if (durationMs > 0) {
        const timer = setTimeout(() => {
          dismiss(id)
        }, durationMs)
        timersRef.current.set(id, timer)
      }

      return id
    },
    [clearTimer, defaultDurationMs, dismiss, maxToasts],
  )

  useEffect(() => {
    const timers = timersRef.current
    return () => {
      timers.forEach((timer) => clearTimeout(timer))
      timers.clear()
    }
  }, [])

  const value = useMemo<ToastContextValue>(
    () => ({ toasts, toast, dismiss, clear }),
    [toasts, toast, dismiss, clear],
  )

  return (
    <ToastContext.Provider value={value}>
      {children}
      {toasts.length > 0 ? (
        <Box
          aria-label="Notificações"
          className="pointer-events-none fixed right-4 bottom-4 z-50 w-[calc(100%-2rem)] max-w-md"
        >
          <Stack space={2} className="pointer-events-auto">
            {toasts.map((item) => (
              <Snackbar
                key={item.id}
                message={item.message}
                action={item.action}
                tone={item.tone}
                onDismiss={() => dismiss(item.id)}
                className="static w-full translate-x-0"
              />
            ))}
          </Stack>
        </Box>
      ) : null}
    </ToastContext.Provider>
  )
}

/**
 * Returns the toast queue controls from `ToastProvider`.
 * Throws an error if called outside a `ToastProvider`.
 */
export function useToast(): ToastContextValue {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider')
  }
  return context
}
