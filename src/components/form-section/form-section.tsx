import { cva, type VariantProps } from 'class-variance-authority'
import { forwardRef, useId, type FieldsetHTMLAttributes, type ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { AlertCircleIcon } from '../icon'

export const formSectionVariants = cva('m-0 min-w-0 w-full', {
  variants: {
    variant: {
      default: 'border-0 border-t border-am-border pt-6',
      plain: 'border-0 p-0',
      card: 'rounded-am-lg border border-am-border bg-am-surface p-5 shadow-am-sm sm:p-6',
      subtle: 'rounded-am-lg border border-am-border bg-am-surface-muted/50 p-5 sm:p-6',
    },
    spacing: {
      sm: 'space-y-3',
      md: 'space-y-4',
      lg: 'space-y-6',
    },
  },
  defaultVariants: {
    variant: 'default',
    spacing: 'md',
  },
})

const columnsMap = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 sm:grid-cols-2',
} as const

export interface FormSectionProps
  extends
    Omit<FieldsetHTMLAttributes<HTMLFieldSetElement>, 'title'>,
    VariantProps<typeof formSectionVariants> {
  /** Accessible group title rendered inside the native `<legend>` element. */
  title: ReactNode
  /** Supporting helper text describing the purpose of the field group. */
  description?: ReactNode
  /** Group-level validation error announced with `role="alert"`. */
  error?: ReactNode
  /** Optional header slot for badges, status pills, or secondary actions. */
  actions?: ReactNode
  /** Visually hides the `<legend>` while preserving it for assistive technology. */
  hideLegend?: boolean
  /** Marks the section visually and semantically as containing required inputs. */
  required?: boolean
  /** Number of columns for the inner fields container. */
  columns?: keyof typeof columnsMap
}

/**
 * Semantic grouped form section built on native `<fieldset>` and `<legend>` elements.
 * Supports group descriptions, validation errors, disabled state propagation, and responsive field columns.
 */
export const FormSection = forwardRef<HTMLFieldSetElement, FormSectionProps>(function FormSection(
  {
    title,
    description,
    error,
    actions,
    hideLegend = false,
    required = false,
    columns = 1,
    variant = 'default',
    spacing = 'md',
    disabled,
    className,
    children,
    id,
    ...props
  },
  ref,
) {
  const generatedId = useId()
  const sectionId = id ?? generatedId
  const descriptionId = `${sectionId}-description`
  const errorId = `${sectionId}-error`

  const describedBy =
    [props['aria-describedby'], description ? descriptionId : null, error ? errorId : null]
      .filter(Boolean)
      .join(' ') || undefined

  return (
    <fieldset
      ref={ref}
      id={sectionId}
      disabled={disabled}
      aria-describedby={describedBy}
      aria-invalid={Boolean(error) || undefined}
      className={cn(formSectionVariants({ variant, spacing }), disabled && 'opacity-65', className)}
      {...props}
    >
      <legend
        className={hideLegend ? 'sr-only' : 'w-full p-0 text-base font-semibold text-am-foreground'}
      >
        <span className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1">
            <span>{title}</span>
            {required ? (
              <>
                <span aria-hidden="true" className="text-am-danger">
                  *
                </span>
                <span className="sr-only"> (required)</span>
              </>
            ) : null}
          </span>
          {actions ? <span className="text-xs font-normal text-am-muted">{actions}</span> : null}
        </span>
      </legend>

      {description ? (
        <p id={descriptionId} className="text-sm leading-relaxed text-am-muted">
          {description}
        </p>
      ) : null}

      <div className={cn('grid gap-4', columnsMap[columns])}>{children}</div>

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
})
