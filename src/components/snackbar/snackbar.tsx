import { CloseIcon } from '../icon'
import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'

const snackbarTones = {
  default: 'border-am-border bg-am-foreground text-am-background',
  success: 'border-am-success bg-am-success-surface text-am-success',
  warning: 'border-am-warning bg-am-warning-surface text-am-warning',
  danger: 'border-am-danger bg-am-danger-surface text-am-danger',
} as const

export type SnackbarTone = keyof typeof snackbarTones

export interface SnackbarProps {
  message: string
  action?: ReactNode
  onDismiss?: () => void
  tone?: SnackbarTone
  className?: string
}

export function Snackbar({
  message,
  action,
  onDismiss,
  tone = 'default',
  className,
}: SnackbarProps) {
  return (
    <div
      role={tone === 'danger' ? 'alert' : 'status'}
      aria-live={tone === 'danger' ? 'assertive' : 'polite'}
      data-tone={tone}
      className={cn(
        'fixed bottom-4 left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-center gap-3 rounded-am-md border px-4 py-3 text-sm shadow-am-md',
        snackbarTones[tone],
        className,
      )}
    >
      <span className="flex-1">{message}</span>
      {action}
      {onDismiss ? (
        <button
          type="button"
          aria-label="Fechar aviso"
          onClick={onDismiss}
          className="inline-flex min-h-6 min-w-6 items-center justify-center rounded-am-sm p-1.5 hover:bg-am-surface-muted hover:text-am-foreground"
        >
          <CloseIcon aria-hidden="true" className="size-4" />
        </button>
      ) : null}
    </div>
  )
}
