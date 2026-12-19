import type { InputHTMLAttributes, ReactNode } from 'react'
import { useId } from 'react'
import { AlertCircleIcon, CheckIcon } from '../icon'
import { cn } from '../../lib/cn'

export interface CheckboxProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type' | 'size'
> {
  label: ReactNode
  hint?: string
  error?: string
}

export function Checkbox({
  label,
  hint,
  error,
  id,
  className,
  disabled,
  required,
  ...props
}: CheckboxProps) {
  const generatedId = useId()
  const checkboxId = id ?? generatedId
  const hintId = `${checkboxId}-hint`
  const errorId = `${checkboxId}-error`
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(' ') || undefined

  return (
    <div className={cn('flex w-full flex-col gap-1', className)}>
      <label
        htmlFor={checkboxId}
        className={cn(
          'inline-flex min-h-9 cursor-pointer items-center gap-2.5 text-sm text-am-foreground',
          disabled && 'cursor-not-allowed opacity-55',
        )}
      >
        <input
          id={checkboxId}
          type="checkbox"
          disabled={disabled}
          required={required}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={describedBy}
          className="peer sr-only"
          {...props}
        />
        <span
          aria-hidden="true"
          className={cn(
            'flex size-5 shrink-0 items-center justify-center rounded-am-sm border-2 border-am-border bg-am-surface transition-colors',
            'peer-checked:border-am-primary peer-checked:bg-am-primary peer-checked:[&>svg]:opacity-100',
            'peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-am-focus',
            'peer-aria-[invalid=true]:border-am-danger',
          )}
        >
          <CheckIcon className="size-3.5 text-am-primary-fg opacity-0" />
        </span>
        <span>
          {label}
          {required ? (
            <span aria-hidden="true" className="ml-0.5 text-am-danger">
              *
            </span>
          ) : null}
        </span>
      </label>
      {hint ? (
        <p id={hintId} className="pl-7.5 text-xs text-am-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p
          id={errorId}
          role="alert"
          className="flex items-center gap-1.5 pl-7.5 text-xs font-medium text-am-danger"
        >
          <AlertCircleIcon aria-hidden="true" className="size-3.5 shrink-0" />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  )
}
