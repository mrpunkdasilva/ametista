import { cva, type VariantProps } from 'class-variance-authority'
import { EyeIcon, EyeOffIcon } from '../icon'
import { useState, type InputHTMLAttributes, type ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { Field } from '../field/field'

export const inputVariants = cva(
  'w-full rounded-am-md border text-sm text-am-foreground placeholder:text-am-muted shadow-am-sm transition-colors focus-visible:border-am-primary focus-visible:ring-2 focus-visible:ring-am-primary/20 disabled:cursor-not-allowed disabled:bg-am-surface-muted/60 disabled:opacity-60 aria-[invalid=true]:border-am-danger aria-[invalid=true]:focus-visible:ring-am-danger/20',
  {
    variants: {
      variant: {
        default: 'border-am-border bg-am-surface hover:border-am-muted',
        filled:
          'border-transparent bg-am-surface-muted hover:border-am-border focus-visible:bg-am-surface',
      },
      size: {
        sm: 'h-9 pl-3 pr-3 py-1.5 text-xs',
        md: 'h-[var(--am-control-height)] pl-3.5 pr-3.5 py-2',
        lg: 'h-12 pl-4 pr-4 py-2.5 text-base',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'md',
    },
  },
)

export interface InputProps
  extends
    Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'prefix'>,
    VariantProps<typeof inputVariants>,
    Pick<FieldPropsSubset, 'label' | 'hideLabel' | 'hint' | 'error'> {
  prefix?: ReactNode
  suffix?: ReactNode
  containerClassName?: string
}

type FieldPropsSubset = {
  label: string
  hideLabel?: boolean
  hint?: string
  error?: string
}

export function Input({
  label,
  hideLabel,
  hint,
  error,
  variant = 'default',
  size = 'md',
  prefix,
  suffix,
  containerClassName,
  className,
  id,
  required,
  type,
  ...props
}: InputProps) {
  const [showPassword, setShowPassword] = useState(false)
  const isPassword = type === 'password'
  const resolvedType = isPassword && showPassword ? 'text' : type
  const isRange = type === 'range'
  const isColor = type === 'color'
  const isFile = type === 'file'
  const hasEndSlot = Boolean(suffix) || isPassword

  return (
    <Field
      label={label}
      hideLabel={hideLabel}
      hint={hint}
      error={error}
      required={required}
      id={id}
    >
      {({ id: inputId, describedBy, invalid, required: isRequired }) => (
        <div className={cn('relative w-full', containerClassName)}>
          {prefix ? (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-am-muted"
            >
              {prefix}
            </span>
          ) : null}
          <input
            id={inputId}
            type={resolvedType}
            required={isRequired}
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            className={cn(
              isRange
                ? 'h-8 w-full cursor-pointer accent-am-primary'
                : inputVariants({ variant, size }),
              isColor && 'w-16 cursor-pointer p-1',
              isFile &&
                'py-1.5 file:mr-3 file:cursor-pointer file:rounded-am-sm file:border-0 file:bg-am-secondary file:px-3 file:py-1 file:text-xs file:font-semibold file:text-am-secondary-fg hover:file:bg-am-secondary-hover',
              prefix && 'pl-10',
              hasEndSlot && 'pr-10',
              className,
            )}
            {...props}
          />
          {isPassword ? (
            <button
              type="button"
              aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
              aria-pressed={showPassword}
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute top-1/2 right-2 inline-flex size-7 -translate-y-1/2 items-center justify-center rounded-am-sm text-am-muted transition-colors hover:bg-am-surface-muted hover:text-am-foreground"
            >
              {showPassword ? (
                <EyeOffIcon aria-hidden="true" className="size-4" />
              ) : (
                <EyeIcon aria-hidden="true" className="size-4" />
              )}
            </button>
          ) : suffix ? (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-am-muted"
            >
              {suffix}
            </span>
          ) : null}
        </div>
      )}
    </Field>
  )
}
