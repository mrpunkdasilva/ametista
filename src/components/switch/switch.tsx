import { AlertCircleIcon } from '../icon'
import { useId, type InputHTMLAttributes, type ReactNode } from 'react'
import { cn } from '../../lib/cn'

export interface SwitchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
  label: ReactNode
  hint?: string
  error?: string
}

export function Switch({
  label,
  hint,
  error,
  id,
  className,
  disabled,
  defaultChecked,
  checked,
  ...props
}: SwitchProps) {
  const generatedId = useId()
  const switchId = id ?? generatedId
  const hintId = `${switchId}-hint`
  const errorId = `${switchId}-error`
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(' ') || undefined

  return (
    <div className={cn('flex w-full flex-col gap-1', className)}>
      <label
        htmlFor={switchId}
        className={cn(
          'inline-flex min-h-9 cursor-pointer items-center justify-between gap-4 text-sm text-am-foreground',
          disabled && 'cursor-not-allowed opacity-55',
        )}
      >
        <span>{label}</span>
        <input
          id={switchId}
          type="checkbox"
          role="switch"
          disabled={disabled}
          defaultChecked={defaultChecked}
          checked={checked}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={describedBy}
          className="peer sr-only"
          {...props}
        />
        <span
          aria-hidden="true"
          className={cn(
            'relative h-6 w-11 shrink-0 rounded-am-full bg-am-border transition-colors',
            'peer-checked:bg-am-primary peer-checked:[&>span]:translate-x-5',
            'peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-am-focus',
            'peer-aria-[invalid=true]:ring-2 peer-aria-[invalid=true]:ring-am-danger',
          )}
        >
          <span className="absolute top-0.5 left-0.5 size-5 rounded-am-full bg-white shadow-am-sm transition-transform" />
        </span>
      </label>
      {hint ? (
        <p id={hintId} className="text-xs text-am-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p
          id={errorId}
          role="alert"
          className="flex items-center gap-1.5 text-xs font-medium text-am-danger"
        >
          <AlertCircleIcon aria-hidden="true" className="size-3.5 shrink-0" />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  )
}
