import { AlertCircleIcon } from '../icon'
import {
  useId,
  useRef,
  useState,
  type ClipboardEvent,
  type KeyboardEvent,
} from 'react'
import { cn } from '../../lib/cn'

export interface OtpInputProps {
  /** Number of verification code slots. */
  length?: number
  /** Accessible label describing the verification code field. */
  label: string
  /** Visually hides the label while keeping it accessible to screen readers. */
  hideLabel?: boolean
  /** Controlled value of the verification code. */
  value?: string
  /** Initial value when uncontrolled. */
  defaultValue?: string
  /** Callback fired whenever the code changes. */
  onChange?: (value: string) => void
  /** Callback fired when all slots are filled. */
  onComplete?: (value: string) => void
  /** Helper text displayed below the inputs. */
  hint?: string
  /** Validation error message displayed below the inputs. */
  error?: string
  /** Disables all input slots. */
  disabled?: boolean
  className?: string
}

export function OtpInput({
  length = 6,
  label,
  hideLabel = false,
  value,
  defaultValue = '',
  onChange,
  onComplete,
  hint,
  error,
  disabled = false,
  className,
}: OtpInputProps) {
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue)
  const inputRefs = useRef<Array<HTMLInputElement | null>>([])

  const baseId = useId()
  const labelId = `${baseId}-label`
  const hintId = `${baseId}-hint`
  const errorId = `${baseId}-error`
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(' ') || undefined

  const isControlled = value !== undefined
  const currentValue = isControlled ? value : uncontrolledValue

  const slots = Array.from({ length }, (_, index) => currentValue[index] ?? '')

  const commitSlots = (nextSlots: string[]) => {
    const joined = nextSlots.join('')
    if (!isControlled) {
      setUncontrolledValue(joined)
    }
    onChange?.(joined)
    if (nextSlots.every((char) => char.length === 1)) {
      onComplete?.(joined)
    }
  }

  const focusSlot = (index: number) => {
    const clamped = Math.max(0, Math.min(index, length - 1))
    inputRefs.current[clamped]?.focus()
    inputRefs.current[clamped]?.select()
  }

  const handleChange = (index: number, rawValue: string) => {
    const cleaned = rawValue.replace(/\s+/g, '')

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

    const nextChar = cleaned.slice(-1)
    const nextSlots = [...slots]
    nextSlots[index] = nextChar
    commitSlots(nextSlots)

    if (nextChar && index < length - 1) {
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
    const pasted = event.clipboardData.getData('text').replace(/\s+/g, '')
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

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <span
        id={labelId}
        className={hideLabel ? 'sr-only' : 'text-sm font-medium text-am-foreground'}
      >
        {label}
      </span>

      <div
        role="group"
        aria-labelledby={labelId}
        aria-describedby={describedBy}
        className="flex flex-wrap items-center gap-2"
      >
        {slots.map((char, index) => (
          <input
            key={index}
            ref={(el) => {
              inputRefs.current[index] = el
            }}
            type="text"
            inputMode="numeric"
            autoComplete={index === 0 ? 'one-time-code' : 'off'}
            aria-label={`${label}, dígito ${index + 1} de ${length}`}
            aria-invalid={Boolean(error) || undefined}
            aria-describedby={describedBy}
            disabled={disabled}
            value={char}
            onChange={(event) => handleChange(index, event.target.value)}
            onKeyDown={(event) => handleKeyDown(index, event)}
            onPaste={(event) => handlePaste(index, event)}
            onFocus={(event) => event.target.select()}
            className={cn(
              'size-11 rounded-am-md border bg-am-surface text-center text-base font-semibold text-am-foreground shadow-am-sm transition-colors',
              'focus-visible:border-am-primary focus-visible:ring-2 focus-visible:ring-am-primary/20 focus-visible:outline-none',
              'disabled:cursor-not-allowed disabled:bg-am-surface-muted/60 disabled:opacity-60',
              error
                ? 'border-am-danger focus-visible:border-am-danger focus-visible:ring-am-danger/20'
                : 'border-am-border hover:border-am-muted',
            )}
          />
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
