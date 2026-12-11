import type { TextareaHTMLAttributes } from 'react'
import { cn } from '../../lib/cn'
import { Field } from '../field/Field'

export interface TextareaProps
  extends
    TextareaHTMLAttributes<HTMLTextAreaElement>,
    Pick<FieldPropsSubset, 'label' | 'hint' | 'error'> {
  containerClassName?: string
}

type FieldPropsSubset = {
  label: string
  hint?: string
  error?: string
}

export function Textarea({
  label,
  hint,
  error,
  containerClassName,
  className,
  id,
  required,
  rows = 4,
  ...props
}: TextareaProps) {
  return (
    <Field label={label} hint={hint} error={error} required={required} id={id}>
      {({ id: textareaId, describedBy, invalid, required: isRequired }) => (
        <div className={cn('w-full', containerClassName)}>
          <textarea
            id={textareaId}
            rows={rows}
            required={isRequired}
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            className={cn(
              'min-h-24 w-full resize-y rounded-am-md border border-am-border bg-am-surface px-3 py-2 text-sm text-am-foreground placeholder:text-am-muted transition-colors hover:border-am-muted focus-visible:border-am-primary disabled:cursor-not-allowed disabled:opacity-55 aria-[invalid=true]:border-am-danger',
              className,
            )}
            {...props}
          />
        </div>
      )}
    </Field>
  )
}
