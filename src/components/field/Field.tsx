import { useId, type ReactNode } from 'react'
import { cn } from '../../lib/cn'

export interface FieldRenderProps {
  id: string
  describedBy: string | undefined
  invalid: boolean
  required: boolean
}

export interface FieldProps {
  label: string
  hint?: string
  error?: string
  required?: boolean
  id?: string
  className?: string
  children: (props: FieldRenderProps) => ReactNode
}

export function Field({
  label,
  hint,
  error,
  required = false,
  id,
  className,
  children,
}: FieldProps) {
  const generatedId = useId()
  const fieldId = id ?? generatedId
  const hintId = `${fieldId}-hint`
  const errorId = `${fieldId}-error`
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(' ') || undefined

  return (
    <div className={cn('flex w-full flex-col gap-1.5', className)}>
      <label htmlFor={fieldId} className="text-sm font-medium text-am-foreground">
        {label}
        {required ? (
          <span aria-hidden="true" className="ml-0.5 text-am-danger">
            *
          </span>
        ) : null}
      </label>
      {children({
        id: fieldId,
        describedBy,
        invalid: Boolean(error),
        required,
      })}
      {hint ? (
        <p id={hintId} className="text-xs text-am-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className="text-xs font-medium text-am-danger">
          {error}
        </p>
      ) : null}
    </div>
  )
}
