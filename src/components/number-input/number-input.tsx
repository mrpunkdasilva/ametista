import { cva, type VariantProps } from 'class-variance-authority'
import {
  useEffect,
  useState,
  type ChangeEvent,
  type FocusEvent,
  type InputHTMLAttributes,
  type KeyboardEvent,
} from 'react'
import { useControllableState } from '../../hooks'
import { cn } from '../../lib/cn'
import { Field } from '../field/field'
import { MinusIcon, PlusIcon } from '../icon'

export const numberInputVariants = cva(
  'flex w-full items-stretch overflow-hidden rounded-am-md border shadow-am-sm transition-colors focus-within:border-am-primary focus-within:ring-2 focus-within:ring-am-primary/20',
  {
    variants: {
      variant: {
        default: 'border-am-border bg-am-surface hover:border-am-muted',
        filled:
          'border-transparent bg-am-surface-muted hover:border-am-border focus-within:bg-am-surface',
      },
      size: {
        sm: 'min-h-9 text-xs',
        md: 'min-h-[var(--am-control-height)] text-sm',
        lg: 'min-h-12 text-base',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'md',
    },
  },
)

const buttonSizeVariants = {
  sm: 'w-9 text-xs',
  md: 'w-10 text-sm',
  lg: 'w-12 text-base',
} as const

export interface NumberInputProps
  extends
    Omit<
      InputHTMLAttributes<HTMLInputElement>,
      'type' | 'size' | 'value' | 'defaultValue' | 'onChange' | 'min' | 'max' | 'step'
    >,
    VariantProps<typeof numberInputVariants> {
  /** Accessible label for the numeric input. */
  label: string
  /** Visually hides the label while keeping it accessible to screen readers. */
  hideLabel?: boolean
  /** Helper text displayed below the control. */
  hint?: string
  /** Validation error message displayed below the control. */
  error?: string
  /** Controlled numeric value. Use `null` for an empty field. */
  value?: number | null
  /** Initial numeric value for uncontrolled usage. */
  defaultValue?: number | null
  /** Callback fired when the numeric value changes. */
  onChange?: (value: number | null) => void
  /** Minimum allowed value. */
  min?: number
  /** Maximum allowed value. */
  max?: number
  /** Step delta applied by stepper buttons and ArrowUp/ArrowDown keys. */
  step?: number
  /** Step delta applied by PageUp/PageDown keys. Defaults to `step * 10`. */
  largeStep?: number
  /** Fixed decimal precision for rounding stepped values. Auto-inferred from `step` when omitted. */
  precision?: number
  /** Whether clearing the input emits `null` instead of reverting to `min ?? 0` on blur. */
  allowEmpty?: boolean
  /** Whether out-of-range typed values are clamped automatically on blur. */
  clampOnBlur?: boolean
  /** Optional unit label displayed next to the numeric value (e.g. `kg`, `%`, `px`). */
  unit?: string
  /** Accessible label for the decrement button. */
  decrementLabel?: string
  /** Accessible label for the increment button. */
  incrementLabel?: string
  /** Additional classes applied to the inner `<input>` element. */
  inputClassName?: string
}

function inferPrecision(step: number, explicitPrecision?: number): number {
  if (explicitPrecision !== undefined) return Math.max(0, explicitPrecision)
  const stepText = String(step)
  const dotIndex = stepText.indexOf('.')
  return dotIndex === -1 ? 0 : stepText.length - dotIndex - 1
}

function roundToPrecision(value: number, precision: number): number {
  if (precision <= 0) return Math.round(value)
  const factor = 10 ** precision
  return Math.round(value * factor) / factor
}

function clampValue(value: number, min?: number, max?: number): number {
  let next = value
  if (min !== undefined && next < min) next = min
  if (max !== undefined && next > max) next = max
  return next
}

function formatNumericValue(value: number | null, precision: number): string {
  if (value === null || Number.isNaN(value)) return ''
  return precision > 0 ? value.toFixed(precision) : String(value)
}

function parseDraftNumber(raw: string): number | null {
  const normalized = raw.trim().replace(',', '.')
  if (!normalized || normalized === '-' || normalized === '.' || normalized === '-.') {
    return null
  }
  const parsed = Number(normalized)
  return Number.isFinite(parsed) ? parsed : null
}

/**
 * Accessible numeric stepper input with keyboard navigation (`ArrowUp`/`ArrowDown`,
 * `PageUp`/`PageDown`, `Home`/`End`), min/max clamping, and precision-safe stepping.
 */
export function NumberInput({
  label,
  hideLabel,
  hint,
  error,
  value,
  defaultValue = null,
  onChange,
  min,
  max,
  step = 1,
  largeStep,
  precision,
  allowEmpty = true,
  clampOnBlur = true,
  unit,
  decrementLabel = 'Diminuir valor',
  incrementLabel = 'Aumentar valor',
  variant = 'default',
  size = 'md',
  disabled = false,
  readOnly = false,
  required = false,
  id,
  className,
  inputClassName,
  onBlur,
  onKeyDown,
  ...props
}: NumberInputProps) {
  const resolvedPrecision = inferPrecision(step, precision)
  const resolvedLargeStep = largeStep ?? step * 10

  const [currentValue, setCurrentValue] = useControllableState<number | null>({
    value,
    defaultValue,
    onChange,
  })

  const [draft, setDraft] = useState<string>(() =>
    formatNumericValue(currentValue, resolvedPrecision),
  )
  const [isEditing, setIsEditing] = useState(false)

  useEffect(() => {
    if (!isEditing) {
      setDraft(formatNumericValue(currentValue, resolvedPrecision))
    }
  }, [currentValue, isEditing, resolvedPrecision])

  const commitValue = (nextValue: number | null, syncDraft = true) => {
    if (nextValue === null) {
      setCurrentValue(null)
      if (syncDraft) setDraft('')
      return
    }
    const clamped = clampValue(roundToPrecision(nextValue, resolvedPrecision), min, max)
    setCurrentValue(clamped)
    if (syncDraft) {
      setDraft(formatNumericValue(clamped, resolvedPrecision))
    }
  }

  const stepBy = (delta: number) => {
    if (disabled || readOnly) return
    const base =
      currentValue !== null
        ? currentValue
        : delta > 0
          ? min !== undefined
            ? min - delta
            : 0
          : max !== undefined
            ? max - delta
            : 0
    const next = clampValue(roundToPrecision(base + delta, resolvedPrecision), min, max)
    setIsEditing(false)
    commitValue(next, true)
  }

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const raw = event.target.value
    setIsEditing(true)
    setDraft(raw)

    if (raw.trim() === '') {
      if (allowEmpty) {
        setCurrentValue(null)
      }
      return
    }

    const parsed = parseDraftNumber(raw)
    if (parsed !== null) {
      setCurrentValue(roundToPrecision(parsed, resolvedPrecision))
    }
  }

  const handleBlur = (event: FocusEvent<HTMLInputElement>) => {
    setIsEditing(false)
    const parsed = parseDraftNumber(draft)

    if (parsed === null) {
      if (allowEmpty) {
        commitValue(null, true)
      } else {
        commitValue(clampValue(min ?? 0, min, max), true)
      }
    } else if (clampOnBlur) {
      commitValue(parsed, true)
    } else {
      const rounded = roundToPrecision(parsed, resolvedPrecision)
      setCurrentValue(rounded)
      setDraft(formatNumericValue(rounded, resolvedPrecision))
    }

    onBlur?.(event)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (disabled || readOnly) {
      onKeyDown?.(event)
      return
    }

    switch (event.key) {
      case 'ArrowUp':
        event.preventDefault()
        stepBy(step)
        break
      case 'ArrowDown':
        event.preventDefault()
        stepBy(-step)
        break
      case 'PageUp':
        event.preventDefault()
        stepBy(resolvedLargeStep)
        break
      case 'PageDown':
        event.preventDefault()
        stepBy(-resolvedLargeStep)
        break
      case 'Home':
        if (min !== undefined) {
          event.preventDefault()
          setIsEditing(false)
          commitValue(min, true)
        }
        break
      case 'End':
        if (max !== undefined) {
          event.preventDefault()
          setIsEditing(false)
          commitValue(max, true)
        }
        break
      default:
        break
    }

    onKeyDown?.(event)
  }

  const isAtMin = min !== undefined && currentValue !== null && currentValue <= min
  const isAtMax = max !== undefined && currentValue !== null && currentValue >= max
  const isDecimal = resolvedPrecision > 0 || (min !== undefined && min < 0)
  const resolvedSize = size ?? 'md'

  const valueText =
    currentValue !== null && unit
      ? `${formatNumericValue(currentValue, resolvedPrecision)} ${unit}`
      : undefined

  return (
    <Field
      label={label}
      hideLabel={hideLabel}
      hint={hint}
      error={error}
      required={required}
      id={id}
      className={className}
    >
      {({ id: inputId, describedBy, invalid, required: isRequired }) => (
        <div
          className={cn(
            numberInputVariants({ variant, size: resolvedSize }),
            invalid &&
              'border-am-danger focus-within:border-am-danger focus-within:ring-am-danger/20',
            disabled && 'cursor-not-allowed bg-am-surface-muted/60 opacity-60',
          )}
        >
          <button
            type="button"
            aria-label={decrementLabel}
            disabled={disabled || readOnly || isAtMin}
            onClick={() => stepBy(-step)}
            className={cn(
              'inline-flex shrink-0 cursor-pointer items-center justify-center border-r border-am-border text-am-foreground transition-colors hover:bg-am-surface-muted disabled:cursor-not-allowed disabled:opacity-40',
              buttonSizeVariants[resolvedSize],
            )}
          >
            <MinusIcon aria-hidden="true" className="size-4" />
          </button>

          <div className="flex min-w-0 flex-1 items-center gap-1.5 px-3">
            <input
              id={inputId}
              type="text"
              role="spinbutton"
              inputMode={isDecimal ? 'decimal' : 'numeric'}
              value={draft}
              disabled={disabled}
              readOnly={readOnly}
              required={isRequired}
              aria-valuemin={min}
              aria-valuemax={max}
              aria-valuenow={currentValue ?? undefined}
              aria-valuetext={valueText}
              aria-invalid={invalid || undefined}
              aria-describedby={describedBy}
              onChange={handleInputChange}
              onBlur={handleBlur}
              onKeyDown={handleKeyDown}
              className={cn(
                'w-full min-w-0 bg-transparent text-center font-medium text-am-foreground tabular-nums placeholder:text-am-muted focus:outline-none disabled:cursor-not-allowed',
                inputClassName,
              )}
              {...props}
            />
            {unit ? (
              <span aria-hidden="true" className="shrink-0 text-xs font-medium text-am-muted">
                {unit}
              </span>
            ) : null}
          </div>

          <button
            type="button"
            aria-label={incrementLabel}
            disabled={disabled || readOnly || isAtMax}
            onClick={() => stepBy(step)}
            className={cn(
              'inline-flex shrink-0 cursor-pointer items-center justify-center border-l border-am-border text-am-foreground transition-colors hover:bg-am-surface-muted disabled:cursor-not-allowed disabled:opacity-40',
              buttonSizeVariants[resolvedSize],
            )}
          >
            <PlusIcon aria-hidden="true" className="size-4" />
          </button>
        </div>
      )}
    </Field>
  )
}
