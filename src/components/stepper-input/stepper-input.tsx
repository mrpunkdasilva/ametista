import { cva, type VariantProps } from 'class-variance-authority'
import { useCallback, useId, useState, type KeyboardEvent } from 'react'
import { useControllableState } from '../../hooks'
import { cn } from '../../lib/cn'
import { Field } from '../field/field'
import { MinusIcon, PlusIcon } from '../icon'

export const stepperInputVariants = cva(
  'inline-flex items-center overflow-hidden rounded-am-md border transition-colors focus-within:border-am-primary focus-within:ring-2 focus-within:ring-am-primary/20',
  {
    variants: {
      variant: {
        default: 'border-am-border bg-am-surface',
        filled: 'border-transparent bg-am-surface-muted',
      },
      size: {
        sm: 'h-8',
        md: 'h-[var(--am-control-height)]',
        lg: 'h-12',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'md',
    },
  },
)

const buttonSizeClasses = {
  sm: 'min-w-8 px-1.5',
  md: 'min-w-9 px-2',
  lg: 'min-w-11 px-2.5',
} as const

const valueSizeClasses = {
  sm: 'w-10 text-xs',
  md: 'w-12 text-sm',
  lg: 'w-14 text-base',
} as const

export interface StepperInputProps extends VariantProps<typeof stepperInputVariants> {
  /** Controlled numeric value. */
  value?: number
  /** Initial uncontrolled value. Defaults to `min`. */
  defaultValue?: number
  /** Callback fired when the committed numeric value changes. */
  onChange?: (value: number) => void
  /** Minimum allowed value. Defaults to `0`. */
  min?: number
  /** Optional maximum allowed value. */
  max?: number
  /** Increment/decrement step size. Defaults to `1`. */
  step?: number
  /** Optional visible field label. */
  label?: string
  /** Visually hides `label` while keeping it accessible to screen readers. */
  hideLabel?: boolean
  /** Helper hint displayed below the stepper when `label` is used. */
  hint?: string
  /** Validation error message displayed below the stepper. */
  error?: string
  /** Marks the field as required when `label` is provided. */
  required?: boolean
  /** Accessible label used when `label` is omitted (compact inline mode). */
  ariaLabel?: string
  /** Accessible label for the decrement button. */
  decrementLabel?: string
  /** Accessible label for the increment button. */
  incrementLabel?: string
  /** Allows typing a number directly into the center spinbutton. Defaults to `true`. */
  allowManualInput?: boolean
  /** Optional unit text announced to screen readers (e.g. `"items"`). */
  unit?: string
  /** Disables all interactions. */
  disabled?: boolean
  /** Prevents edits while keeping focusability. */
  readOnly?: boolean
  /** Optional HTML `id` attribute for the spinbutton control. */
  id?: string
  /** Optional HTML `name` attribute for form submission. */
  name?: string
  className?: string
}

function getDecimalPrecision(step: number): number {
  const text = String(step)
  const dotIndex = text.indexOf('.')
  return dotIndex === -1 ? 0 : text.length - dotIndex - 1
}

function normalizeValue(value: number, min: number, max: number | undefined, step: number): number {
  const clamped = max !== undefined ? Math.min(max, Math.max(min, value)) : Math.max(min, value)
  const precision = getDecimalPrecision(step)
  return precision > 0 ? Number(clamped.toFixed(precision)) : Math.round(clamped * 1e9) / 1e9
}

/**
 * Compact `+/-` numeric quantity stepper with configurable `min`/`max` bounds,
 * full ARIA `spinbutton` keyboard support, and zero layout shift (`tabular-nums`).
 */
export function StepperInput({
  value: controlledValue,
  defaultValue,
  onChange,
  min = 0,
  max,
  step = 1,
  label,
  hideLabel = false,
  hint,
  error,
  required = false,
  ariaLabel = 'Quantity',
  decrementLabel = 'Decrease quantity',
  incrementLabel = 'Increase quantity',
  allowManualInput = true,
  unit,
  disabled = false,
  readOnly = false,
  variant = 'default',
  size = 'md',
  id,
  name,
  className,
}: StepperInputProps) {
  const resolvedDefault = normalizeValue(defaultValue ?? min, min, max, step)
  const [rawValue, setRawValue] = useControllableState<number>({
    value: controlledValue,
    defaultValue: resolvedDefault,
    onChange,
  })

  const currentValue = normalizeValue(rawValue, min, max, step)
  const [isEditing, setIsEditing] = useState(false)
  const [draft, setDraft] = useState(String(currentValue))
  const [announcement, setAnnouncement] = useState('')

  const generatedId = useId()
  const controlId = id ?? generatedId
  const resolvedSize = size ?? 'md'
  const resolvedName = label ?? ariaLabel

  const isAtMin = currentValue <= min
  const isAtMax = max !== undefined && currentValue >= max

  const commitValue = useCallback(
    (next: number, announceChange = false) => {
      if (disabled || readOnly) return
      const clamped = normalizeValue(next, min, max, step)
      if (clamped !== currentValue) {
        setRawValue(clamped)
      }
      if (announceChange) {
        const unitSuffix = unit ? ` ${unit}` : ''
        setAnnouncement(`${resolvedName}: ${clamped}${unitSuffix}`)
      }
      return clamped
    },
    [currentValue, disabled, max, min, readOnly, resolvedName, setRawValue, step, unit],
  )

  const handleStep = useCallback(
    (delta: number, announceChange = true) => {
      const next = commitValue(currentValue + delta, announceChange)
      if (isEditing && next !== undefined) {
        setDraft(String(next))
      }
    },
    [commitValue, currentValue, isEditing],
  )

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (disabled || readOnly) return

    switch (event.key) {
      case 'ArrowUp':
        event.preventDefault()
        handleStep(step, false)
        break
      case 'ArrowDown':
        event.preventDefault()
        handleStep(-step, false)
        break
      case 'PageUp':
        event.preventDefault()
        handleStep(step * 10, false)
        break
      case 'PageDown':
        event.preventDefault()
        handleStep(-step * 10, false)
        break
      case 'Home':
        event.preventDefault()
        commitValue(min, false)
        if (isEditing) setDraft(String(min))
        break
      case 'End':
        if (max !== undefined) {
          event.preventDefault()
          commitValue(max, false)
          if (isEditing) setDraft(String(max))
        }
        break
      case 'Enter':
        if (allowManualInput) {
          const parsed = Number(draft.trim())
          if (draft.trim() !== '' && Number.isFinite(parsed)) {
            const clamped = commitValue(parsed, false)
            if (clamped !== undefined) setDraft(String(clamped))
          } else {
            setDraft(String(currentValue))
          }
        }
        break
    }
  }

  const handleInputChange = (nextText: string) => {
    setDraft(nextText)
    const trimmed = nextText.trim()
    if (trimmed === '' || trimmed === '-') return
    const parsed = Number(trimmed)
    if (Number.isFinite(parsed)) {
      if (parsed >= min && (max === undefined || parsed <= max)) {
        commitValue(parsed, false)
      }
    }
  }

  const handleFocus = () => {
    if (disabled) return
    setIsEditing(true)
    setDraft(String(currentValue))
  }

  const handleBlur = () => {
    setIsEditing(false)
    const trimmed = draft.trim()
    const parsed = Number(trimmed)
    if (trimmed !== '' && Number.isFinite(parsed)) {
      const clamped = commitValue(parsed, false)
      setDraft(String(clamped ?? currentValue))
    } else {
      setDraft(String(currentValue))
    }
  }

  const renderControl = (fieldProps?: {
    id: string
    describedBy: string | undefined
    invalid: boolean
    required: boolean
  }) => {
    const resolvedId = fieldProps?.id ?? controlId
    const isInvalid = fieldProps?.invalid ?? Boolean(error)

    return (
      <div className={cn('inline-flex flex-col gap-1.5', !label && className)}>
        <div
          role="group"
          aria-label={label ? undefined : ariaLabel}
          data-disabled={disabled || undefined}
          data-invalid={isInvalid || undefined}
          className={cn(
            stepperInputVariants({ variant, size: resolvedSize }),
            isInvalid &&
              'border-am-danger focus-within:border-am-danger focus-within:ring-am-danger/20',
            disabled && 'cursor-not-allowed bg-am-surface-muted/60 opacity-60',
          )}
        >
          <button
            type="button"
            aria-label={decrementLabel}
            disabled={disabled || readOnly || isAtMin}
            onClick={() => handleStep(-step, true)}
            className={cn(
              'inline-flex h-full shrink-0 cursor-pointer items-center justify-center border-r border-am-border text-am-foreground transition-colors hover:bg-am-surface-muted focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-am-focus disabled:cursor-not-allowed disabled:text-am-muted disabled:opacity-45 disabled:hover:bg-transparent',
              buttonSizeClasses[resolvedSize],
            )}
          >
            <MinusIcon aria-hidden="true" className="size-3.5" />
          </button>

          {allowManualInput ? (
            <input
              id={resolvedId}
              name={name}
              type="text"
              inputMode={getDecimalPrecision(step) > 0 ? 'decimal' : 'numeric'}
              role="spinbutton"
              aria-label={label ? undefined : ariaLabel}
              aria-valuenow={currentValue}
              aria-valuemin={min}
              aria-valuemax={max}
              aria-valuetext={unit ? `${currentValue} ${unit}` : undefined}
              aria-describedby={fieldProps?.describedBy}
              aria-invalid={isInvalid || undefined}
              aria-readonly={readOnly || undefined}
              disabled={disabled}
              readOnly={readOnly}
              required={fieldProps?.required ?? required}
              value={isEditing ? draft : String(currentValue)}
              onChange={(event) => handleInputChange(event.target.value)}
              onFocus={handleFocus}
              onBlur={handleBlur}
              onKeyDown={handleKeyDown}
              className={cn(
                'h-full border-0 bg-transparent text-center font-medium text-am-foreground tabular-nums focus:outline-none disabled:cursor-not-allowed',
                valueSizeClasses[resolvedSize],
              )}
            />
          ) : (
            <div
              id={resolvedId}
              role="spinbutton"
              tabIndex={disabled ? -1 : 0}
              aria-label={label ? undefined : ariaLabel}
              aria-valuenow={currentValue}
              aria-valuemin={min}
              aria-valuemax={max}
              aria-valuetext={unit ? `${currentValue} ${unit}` : undefined}
              aria-describedby={fieldProps?.describedBy}
              onKeyDown={handleKeyDown}
              className={cn(
                'inline-flex h-full select-none items-center justify-center font-medium text-am-foreground tabular-nums focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-am-focus',
                valueSizeClasses[resolvedSize],
              )}
            >
              {currentValue}
            </div>
          )}

          <button
            type="button"
            aria-label={incrementLabel}
            disabled={disabled || readOnly || isAtMax}
            onClick={() => handleStep(step, true)}
            className={cn(
              'inline-flex h-full shrink-0 cursor-pointer items-center justify-center border-l border-am-border text-am-foreground transition-colors hover:bg-am-surface-muted focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-am-focus disabled:cursor-not-allowed disabled:text-am-muted disabled:opacity-45 disabled:hover:bg-transparent',
              buttonSizeClasses[resolvedSize],
            )}
          >
            <PlusIcon aria-hidden="true" className="size-3.5" />
          </button>
        </div>

        {!label && error ? (
          <p role="alert" className="text-xs font-medium text-am-danger">
            {error}
          </p>
        ) : null}

        <span role="status" aria-live="polite" aria-atomic="true" className="sr-only">
          {announcement}
        </span>
      </div>
    )
  }

  if (label) {
    return (
      <Field
        label={label}
        hideLabel={hideLabel}
        hint={hint}
        error={error}
        required={required}
        id={controlId}
        className={cn('w-auto', className)}
      >
        {(fieldProps) => renderControl(fieldProps)}
      </Field>
    )
  }

  return renderControl()
}
