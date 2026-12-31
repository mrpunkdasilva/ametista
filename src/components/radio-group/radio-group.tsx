import { AlertCircleIcon } from '../icon'
import { useId, type ReactNode } from 'react'
import { cn } from '../../lib/cn'

export interface RadioOption {
  label: ReactNode
  value: string
  description?: string
  disabled?: boolean
}

export interface RadioGroupProps {
  label: string
  options: readonly RadioOption[]
  name?: string
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  hint?: string
  error?: string
  orientation?: 'vertical' | 'horizontal'
  variant?: 'default' | 'card'
  className?: string
}

export function RadioGroup({
  label,
  options,
  name,
  value,
  defaultValue,
  onValueChange,
  hint,
  error,
  orientation = 'vertical',
  variant = 'default',
  className,
}: RadioGroupProps) {
  const generatedId = useId()
  const groupId = name ?? generatedId
  const hintId = `${groupId}-hint`
  const errorId = `${groupId}-error`
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(' ') || undefined

  return (
    <fieldset
      aria-describedby={describedBy}
      aria-invalid={Boolean(error) || undefined}
      className={cn('flex w-full flex-col gap-2 border-0 p-0', className)}
    >
      <legend className="text-sm font-medium text-am-foreground">{label}</legend>
      <div
        className={cn('flex gap-3', orientation === 'vertical' ? 'flex-col' : 'flex-row flex-wrap')}
      >
        {options.map((option) => (
          <label
            key={option.value}
            htmlFor={`${groupId}-${option.value}`}
            className={cn(
              'inline-flex min-h-9 cursor-pointer items-center gap-2.5 text-sm text-am-foreground',
              variant === 'card' &&
                'items-start rounded-am-md border border-am-border bg-am-surface p-3.5 transition-colors hover:border-am-muted has-[:checked]:border-am-primary has-[:checked]:bg-am-surface-selected',
              option.disabled && 'cursor-not-allowed opacity-55',
            )}
          >
            <input
              id={`${groupId}-${option.value}`}
              type="radio"
              name={groupId}
              value={option.value}
              checked={value !== undefined ? value === option.value : undefined}
              defaultChecked={
                value === undefined && defaultValue !== undefined
                  ? defaultValue === option.value
                  : undefined
              }
              disabled={option.disabled}
              onChange={() => onValueChange?.(option.value)}
              className="peer sr-only"
            />
            <span
              aria-hidden="true"
              className={cn(
                'mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-am-full border-2 border-am-border bg-am-surface',
                'peer-checked:border-[6px] peer-checked:border-am-primary',
                'peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-am-focus',
              )}
            />
            <span className="flex flex-col">
              {option.label}
              {option.description ? (
                <span className="text-xs text-am-muted">{option.description}</span>
              ) : null}
            </span>
          </label>
        ))}
      </div>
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
    </fieldset>
  )
}
