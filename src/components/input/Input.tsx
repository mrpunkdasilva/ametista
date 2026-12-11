import type { InputHTMLAttributes, ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { Field } from '../field/Field'

const fieldClasses =
  'h-[var(--am-control-height)] w-full rounded-am-md border border-am-border bg-am-surface px-3 text-sm text-am-foreground placeholder:text-am-muted transition-colors hover:border-am-muted focus-visible:border-am-primary disabled:cursor-not-allowed disabled:opacity-55 aria-[invalid=true]:border-am-danger'

export interface InputProps
  extends
    Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'prefix'>,
    Pick<FieldPropsSubset, 'label' | 'hint' | 'error'> {
  prefix?: ReactNode
  suffix?: ReactNode
  containerClassName?: string
}

type FieldPropsSubset = {
  label: string
  hint?: string
  error?: string
}

export function Input({
  label,
  hint,
  error,
  prefix,
  suffix,
  containerClassName,
  className,
  id,
  required,
  ...props
}: InputProps) {
  return (
    <Field label={label} hint={hint} error={error} required={required} id={id}>
      {({ id: inputId, describedBy, invalid, required: isRequired }) => (
        <div className={cn('relative w-full', containerClassName)}>
          {prefix ? (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-am-muted"
            >
              {prefix}
            </span>
          ) : null}
          <input
            id={inputId}
            required={isRequired}
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            className={cn(fieldClasses, prefix && 'pl-9', suffix && 'pr-9', className)}
            {...props}
          />
          {suffix ? (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-am-muted"
            >
              {suffix}
            </span>
          ) : null}
        </div>
      )}
    </Field>
  )
}
