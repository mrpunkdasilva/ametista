import { cva, type VariantProps } from 'class-variance-authority'
import {
  Fragment,
  useEffect,
  useId,
  useRef,
  useState,
  type ClipboardEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { cn } from '../../lib/cn'
import { AlertCircleIcon } from '../icon'

export type PinFieldType = 'numeric' | 'alphanumeric'

const pinSlotVariants = cva(
  'rounded-am-md border bg-am-surface text-center font-semibold text-am-foreground tabular-nums shadow-am-sm transition-colors focus-visible:border-am-primary focus-visible:ring-2 focus-visible:ring-am-primary/20 focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-am-surface-muted/60 disabled:opacity-60',
  {
    variants: {
      size: {
        sm: 'size-10 text-sm',
        md: 'size-11 text-base',
        lg: 'size-12 text-lg',
      },
      invalid: {
        true: 'border-am-danger focus-visible:border-am-danger focus-visible:ring-am-danger/20',
        false: 'border-am-border hover:border-am-muted',
      },
    },
    defaultVariants: {
      size: 'md',
      invalid: false,
    },
  },
)

export interface PinFieldProps extends VariantProps<typeof pinSlotVariants> {
  /** Accessible label describing the segmented PIN or verification field. */
  label: string
  /** Visually hides the label while keeping it accessible to screen readers. */
  hideLabel?: boolean
  /** Number of segmented input slots. */
  length?: number
  /** Character set accepted by each slot. */
  type?: PinFieldType
  /** Masks entered characters (useful for secret PINs). */
  mask?: boolean
  /** Controlled value of the PIN field. */
  value?: string
  /** Initial uncontrolled value of the PIN field. */
  defaultValue?: string
  /** Callback fired whenever the entered code changes. */
  onChange?: (value: string) => void
  /** Callback fired when all segmented slots are filled. */
  onComplete?: (value: string) => void
  /** Optional visual separator rendered after specific 1-based slot positions (e.g. `3`). */
  separatorAt?: number | readonly number[]
  /** Custom separator node rendered when `separatorAt` is configured. */
  separator?: ReactNode
  /** Autocomplete hint applied to the first slot (defaults to `'one-time-code'`). */
  autoComplete?: string
  /** Custom accessible label builder for individual slots. */
  getSlotLabel?: (index: number, length: number) => string
  /** Helper text displayed below the segmented inputs. */
  hint?: string
  /** Validation error message displayed below the segmented inputs. */
  error?: string
  /** Marks the segmented field as required. */
  required?: boolean
  /** Disables all segmented slots. */
  disabled?: boolean
  /** Optional form field name applied to a hidden input carrying the joined value. */
  name?: string
  id?: string
  className?: string
}

function sanitizePinText(raw: string, type: PinFieldType): string {
  if (type === 'numeric') {
    return raw.replace(/\D/g, '')
  }
  return raw.replace(/[^a-zA-Z0-9]/g, '')
}

function buildSlots(raw: string, length: number, type: PinFieldType): string[] {
  const sanitized = sanitizePinText(raw, type).slice(0, length)
  return Array.from({ length }, (_, index) => sanitized[index] ?? '')
}

/**
 * Accessible segmented PIN and verification code field compliant with
 * WCAG 2.2 Accessible Authentication (supports full-code paste and keyboard navigation).
 */
export function PinField({
  label,
  hideLabel = false,
  length = 4,
  type = 'numeric',
  mask = false,
  size = 'md',
  value,
  defaultValue = '',
  onChange,
  onComplete,
  separatorAt,
  separator = (
    <span aria-hidden="true" className="px-0.5 text-sm font-semibold text-am-muted select-none">
      -
    </span>
  ),
  autoComplete = 'one-time-code',
  getSlotLabel,
  hint,
  error,
  required = false,
  disabled = false,
  name,
  id,
  className,
}: PinFieldProps) {
  const [slots, setSlots] = useState<string[]>(() =>
    buildSlots(value ?? defaultValue, length, type),
  )
  const lastEmittedRef = useRef<string | null>(null)

  useEffect(() => {
    if (value === undefined) return
    const sanitized = sanitizePinText(value, type).slice(0, length)
    if (sanitized === lastEmittedRef.current) return
    setSlots(buildSlots(sanitized, length, type))
  }, [value, length, type])

  useEffect(() => {
    setSlots((prev) => {
      if (prev.length === length) return prev
      return Array.from({ length }, (_, index) => prev[index] ?? '')
    })
  }, [length])

  const inputRefs = useRef<Array<HTMLInputElement | null>>([])
  const generatedId = useId()
  const baseId = id ?? generatedId
  const labelId = `${baseId}-label`
  const hintId = `${baseId}-hint`
  const errorId = `${baseId}-error`
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(' ') || undefined
  const isInvalid = Boolean(error)

  const currentValue = slots.join('')
  const separatorPositions = new Set(
    separatorAt === undefined ? [] : Array.isArray(separatorAt) ? separatorAt : [separatorAt],
  )

  const commitSlots = (nextSlots: string[]) => {
    const normalized = Array.from({ length }, (_, index) => nextSlots[index] ?? '')
    const joined = normalized.join('')
    lastEmittedRef.current = joined
    setSlots(normalized)
    onChange?.(joined)
    if (normalized.every((char) => char.length === 1)) {
      onComplete?.(joined)
    }
  }

  const focusSlot = (index: number) => {
    const clamped = Math.max(0, Math.min(index, length - 1))
    const target = inputRefs.current[clamped]
    target?.focus()
    target?.select()
  }

  const handleChange = (index: number, rawInput: string) => {
    const cleaned = sanitizePinText(rawInput, type)
    if (!cleaned && rawInput.length > 0) {
      return
    }

    if (cleaned.length > 1) {
      const nextSlots = [...slots]
      const chars = cleaned.slice(0, length - index).split('')
      chars.forEach((char, offset) => {
        nextSlots[index + offset] = char
      })
      commitSlots(nextSlots)
      focusSlot(Math.min(index + chars.length, length - 1))
      return
    }

    const nextSlots = [...slots]
    nextSlots[index] = cleaned
    commitSlots(nextSlots)

    if (cleaned && index < length - 1) {
      focusSlot(index + 1)
    }
  }

  const handleKeyDown = (index: number, event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      focusSlot(index - 1)
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      focusSlot(index + 1)
    } else if (event.key === 'Home') {
      event.preventDefault()
      focusSlot(0)
    } else if (event.key === 'End') {
      event.preventDefault()
      focusSlot(length - 1)
    } else if (event.key === 'Delete') {
      event.preventDefault()
      const nextSlots = [...slots]
      nextSlots[index] = ''
      commitSlots(nextSlots)
    } else if (event.key === 'Backspace') {
      event.preventDefault()
      const nextSlots = [...slots]
      if (nextSlots[index]) {
        nextSlots[index] = ''
        commitSlots(nextSlots)
      } else if (index > 0) {
        nextSlots[index - 1] = ''
        commitSlots(nextSlots)
        focusSlot(index - 1)
      }
    }
  }

  const handlePaste = (index: number, event: ClipboardEvent<HTMLInputElement>) => {
    event.preventDefault()
    const pasted = sanitizePinText(event.clipboardData.getData('text'), type)
    if (!pasted) return

    const startIndex = pasted.length >= length ? 0 : index
    const nextSlots = [...slots]
    const chars = pasted.slice(0, length - startIndex).split('')
    chars.forEach((char, offset) => {
      nextSlots[startIndex + offset] = char
    })
    commitSlots(nextSlots)
    focusSlot(Math.min(startIndex + chars.length - 1, length - 1))
  }

  const unitWord = type === 'numeric' ? 'digit' : 'character'

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <span
        id={labelId}
        className={hideLabel ? 'sr-only' : 'text-sm font-medium text-am-foreground'}
      >
        {label}
        {required ? (
          <span aria-hidden="true" className="ml-0.5 text-am-danger">
            *
          </span>
        ) : null}
      </span>

      <div
        role="group"
        aria-labelledby={labelId}
        aria-describedby={describedBy}
        className="flex flex-wrap items-center gap-2"
      >
        {name ? <input type="hidden" name={name} value={currentValue} /> : null}
        {slots.map((char, index) => (
          <Fragment key={index}>
            <input
              ref={(el) => {
                inputRefs.current[index] = el
              }}
              id={index === 0 ? baseId : undefined}
              type={mask ? 'password' : 'text'}
              inputMode={type === 'numeric' ? 'numeric' : 'text'}
              autoComplete={index === 0 ? autoComplete : 'off'}
              maxLength={length}
              required={required}
              disabled={disabled}
              value={char}
              aria-label={
                getSlotLabel
                  ? getSlotLabel(index, length)
                  : `${label}, ${unitWord} ${index + 1} of ${length}`
              }
              aria-invalid={isInvalid || undefined}
              aria-describedby={describedBy}
              onChange={(event) => handleChange(index, event.target.value)}
              onKeyDown={(event) => handleKeyDown(index, event)}
              onPaste={(event) => handlePaste(index, event)}
              onFocus={(event) => event.target.select()}
              className={pinSlotVariants({ size, invalid: isInvalid })}
            />
            {separatorPositions.has(index + 1) && index + 1 < length ? separator : null}
          </Fragment>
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
    </div>
  )
}
