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
import { cn } from '../../lib/cn'

export type AnnouncerPoliteness = 'polite' | 'assertive'

export interface VisuallyHiddenAnnouncerProps {
  /** Message announced using the `politeness` level (default `'polite'`). */
  message?: string
  /** Politeness level for `message`. Defaults to `'polite'`. */
  politeness?: AnnouncerPoliteness
  /** Optional dedicated polite announcement channel (overrides `message` when `politeness === 'polite'`). */
  politeMessage?: string
  /** Optional dedicated assertive announcement channel (overrides `message` when `politeness === 'assertive'`). */
  assertiveMessage?: string
  /**
   * Optional key incremented or changed to force re-announcing an identical message
   * (e.g. repeating `"Added to cart"` twice in a row).
   */
  announcementKey?: string | number
  /** Optional auto-clear timeout in milliseconds after an announcement is displayed. */
  clearAfterMs?: number
  /** Optional HTML `id` prefix for the live regions. */
  id?: string
  className?: string
}

/**
 * Persistent screen-reader live announcer that keeps polite (`role="status"`) and
 * assertive (`role="alert"`) regions mounted in the DOM at all times so assistive
 * technologies reliably detect dynamic announcements with zero visual layout shift.
 */
export function VisuallyHiddenAnnouncer({
  message = '',
  politeness = 'polite',
  politeMessage,
  assertiveMessage,
  announcementKey,
  clearAfterMs,
  id,
  className,
}: VisuallyHiddenAnnouncerProps) {
  const resolvedPolite = politeMessage ?? (politeness === 'polite' ? message : '')
  const resolvedAssertive = assertiveMessage ?? (politeness === 'assertive' ? message : '')
  const currentSignature = `${resolvedPolite}|${resolvedAssertive}|${String(announcementKey ?? '')}`

  const prevRef = useRef({
    polite: resolvedPolite,
    assertive: resolvedAssertive,
    key: announcementKey,
  })

  const [suppressRepeat, setSuppressRepeat] = useState(false)
  const [autoClearedSignature, setAutoClearedSignature] = useState<string | null>(null)

  useEffect(() => {
    const prev = prevRef.current
    const isSameText = prev.polite === resolvedPolite && prev.assertive === resolvedAssertive
    const keyChanged = prev.key !== announcementKey
    prevRef.current = {
      polite: resolvedPolite,
      assertive: resolvedAssertive,
      key: announcementKey,
    }

    const timers: ReturnType<typeof setTimeout>[] = []

    if (isSameText && keyChanged && (resolvedPolite || resolvedAssertive)) {
      timers.push(setTimeout(() => setSuppressRepeat(true), 0))
      timers.push(setTimeout(() => setSuppressRepeat(false), 30))
    }

    if (clearAfterMs !== undefined && clearAfterMs > 0 && (resolvedPolite || resolvedAssertive)) {
      timers.push(setTimeout(() => setAutoClearedSignature(currentSignature), clearAfterMs))
    }

    return () => {
      timers.forEach(clearTimeout)
    }
  }, [announcementKey, clearAfterMs, currentSignature, resolvedAssertive, resolvedPolite])

  const isCleared = suppressRepeat || autoClearedSignature === currentSignature

  return (
    <div id={id} data-am-announcer="" className={cn('sr-only', className)}>
      <div
        id={id ? `${id}-polite` : undefined}
        role="status"
        aria-live="polite"
        aria-atomic="true"
        aria-relevant="additions text"
        data-am-announcer-polite=""
      >
        {isCleared ? '' : resolvedPolite}
      </div>
      <div
        id={id ? `${id}-assertive` : undefined}
        role="alert"
        aria-live="assertive"
        aria-atomic="true"
        aria-relevant="additions text"
        data-am-announcer-assertive=""
      >
        {isCleared ? '' : resolvedAssertive}
      </div>
    </div>
  )
}

export interface AnnounceOptions {
  /** Politeness priority for the announcement. Defaults to `'polite'`. */
  politeness?: AnnouncerPoliteness
}

export interface AnnouncerContextValue {
  /** Triggers a screen-reader announcement without altering visual layout or focus. */
  announce: (message: string, options?: AnnounceOptions) => void
  /** Clears any active announcements from both live regions. */
  clear: () => void
}

export interface AnnouncerProviderProps {
  children: ReactNode
  /** Optional auto-clear timeout in milliseconds for imperative announcements. */
  clearAfterMs?: number
}

const AnnouncerContext = createContext<AnnouncerContextValue | null>(null)

/**
 * Provides a persistent root-level `VisuallyHiddenAnnouncer` and imperative `useAnnouncer()` hook.
 */
export function AnnouncerProvider({ children, clearAfterMs }: AnnouncerProviderProps) {
  const [state, setState] = useState<{
    politeMessage: string
    assertiveMessage: string
    key: number
  }>({
    politeMessage: '',
    assertiveMessage: '',
    key: 0,
  })

  const announce = useCallback((message: string, options?: AnnounceOptions) => {
    const politeness = options?.politeness ?? 'polite'
    setState((prev) => ({
      politeMessage: politeness === 'polite' ? message : '',
      assertiveMessage: politeness === 'assertive' ? message : '',
      key: prev.key + 1,
    }))
  }, [])

  const clear = useCallback(() => {
    setState((prev) => ({
      politeMessage: '',
      assertiveMessage: '',
      key: prev.key + 1,
    }))
  }, [])

  const value = useMemo<AnnouncerContextValue>(() => ({ announce, clear }), [announce, clear])

  return (
    <AnnouncerContext.Provider value={value}>
      {children}
      <VisuallyHiddenAnnouncer
        politeMessage={state.politeMessage}
        assertiveMessage={state.assertiveMessage}
        announcementKey={state.key}
        clearAfterMs={clearAfterMs}
      />
    </AnnouncerContext.Provider>
  )
}

/**
 * Accesses the nearest `AnnouncerProvider` to trigger polite or assertive screen-reader announcements.
 */
export function useAnnouncer(): AnnouncerContextValue {
  const context = useContext(AnnouncerContext)
  if (!context) {
    throw new Error('useAnnouncer must be used within an AnnouncerProvider.')
  }
  return context
}
