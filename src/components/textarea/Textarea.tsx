import { useState, type ChangeEvent, type TextareaHTMLAttributes } from 'react'
import { cn } from '../../lib/cn'
import { Field } from '../field/Field'

export interface TextareaProps
  extends
    TextareaHTMLAttributes<HTMLTextAreaElement>,
    Pick<FieldPropsSubset, 'label' | 'hint' | 'error'> {
  containerClassName?: string
  /** Shows a live character counter when `maxLength` is set. */
  showCount?: boolean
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
  showCount = false,
  className,
  id,
  required,
  rows = 4,
  maxLength,
  value,
  defaultValue,
  onChange,
  ...props
}: TextareaProps) {
  const [internalLength, setInternalLength] = useState(
    () => String(value ?? defaultValue ?? '').length,
  )
  const currentLength = value !== undefined ? String(value).length : internalLength

  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    if (value === undefined) setInternalLength(event.target.value.length)
    onChange?.(event)
  }

  return (
    <Field label={label} hint={hint} error={error} required={required} id={id}>
      {({ id: textareaId, describedBy, invalid, required: isRequired }) => (
        <div className={cn('flex w-full flex-col gap-1', containerClassName)}>
          <textarea
            id={textareaId}
            rows={rows}
            maxLength={maxLength}
            value={value}
            defaultValue={defaultValue}
            onChange={handleChange}
            required={isRequired}
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            className={cn(
              'min-h-28 w-full resize-y rounded-am-md border border-am-border bg-am-surface px-3.5 py-2.5 text-sm leading-relaxed text-am-foreground placeholder:text-am-muted shadow-am-sm transition-colors hover:border-am-muted focus-visible:border-am-primary focus-visible:ring-2 focus-visible:ring-am-primary/20 disabled:cursor-not-allowed disabled:bg-am-surface-muted/60 disabled:opacity-60 aria-[invalid=true]:border-am-danger',
              className,
            )}
            {...props}
          />
          {showCount && maxLength !== undefined ? (
            <span className="self-end text-xs text-am-muted tabular-nums">
              {currentLength} / {maxLength}
            </span>
          ) : null}
        </div>
      )}
    </Field>
  )
}
