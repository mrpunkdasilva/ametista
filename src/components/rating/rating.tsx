import { StarIcon } from '../icon'
import { useId, useRef, useState, type KeyboardEvent } from 'react'
import { cn } from '../../lib/cn'

export interface RatingProps {
  /** Accessible label describing what is being rated. */
  label: string
  /** Visually hides the label while keeping it accessible to screen readers. */
  hideLabel?: boolean
  /** Controlled rating value (1 to max, or 0 for unrated). */
  value?: number
  /** Initial rating value when uncontrolled. */
  defaultValue?: number
  /** Maximum number of stars. */
  max?: number
  /** Callback fired when the rating changes. */
  onChange?: (value: number) => void
  /** Prevents user interaction while displaying the current rating. */
  readOnly?: boolean
  className?: string
}

export function Rating({
  label,
  hideLabel = false,
  value,
  defaultValue = 0,
  max = 5,
  onChange,
  readOnly = false,
  className,
}: RatingProps) {
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue)
  const [hoverValue, setHoverValue] = useState<number | null>(null)
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([])

  const labelId = useId()
  const isControlled = value !== undefined
  const currentValue = isControlled ? value : uncontrolledValue
  const displayValue = !readOnly && hoverValue !== null ? hoverValue : currentValue

  const selectValue = (nextValue: number, focusIndex?: number) => {
    if (readOnly) return
    const clamped = Math.max(1, Math.min(max, nextValue))
    if (!isControlled) {
      setUncontrolledValue(clamped)
    }
    onChange?.(clamped)
    if (focusIndex !== undefined) {
      itemRefs.current[focusIndex]?.focus()
    }
  }

  const handleKeyDown = (index: number, event: KeyboardEvent<HTMLButtonElement>) => {
    if (readOnly) return

    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
      event.preventDefault()
      const next = Math.min(max, (currentValue > 0 ? currentValue : index + 1) + 1)
      selectValue(next, next - 1)
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
      event.preventDefault()
      const prev = Math.max(1, (currentValue > 0 ? currentValue : index + 1) - 1)
      selectValue(prev, prev - 1)
    } else if (event.key === 'Home') {
      event.preventDefault()
      selectValue(1, 0)
    } else if (event.key === 'End') {
      event.preventDefault()
      selectValue(max, max - 1)
    }
  }

  return (
    <div
      onMouseLeave={() => setHoverValue(null)}
      className={cn('inline-flex flex-col gap-1.5', className)}
    >
      <span
        id={labelId}
        className={hideLabel ? 'sr-only' : 'text-sm font-medium text-am-foreground'}
      >
        {label}
      </span>

      <div
        role="radiogroup"
        aria-labelledby={labelId}
        aria-readonly={readOnly || undefined}
        className="inline-flex items-center gap-1"
      >
        {Array.from({ length: max }, (_, index) => {
          const starValue = index + 1
          const isChecked = currentValue === starValue
          const isFilled = starValue <= displayValue
          const isTabbable = !readOnly && (currentValue > 0 ? isChecked : starValue === 1)

          return (
            <button
              key={starValue}
              ref={(el) => {
                itemRefs.current[index] = el
              }}
              type="button"
              role="radio"
              aria-checked={isChecked}
              aria-label={`${starValue} de ${max} ${starValue === 1 ? 'estrela' : 'estrelas'}`}
              tabIndex={isTabbable ? 0 : -1}
              onClick={() => selectValue(starValue)}
              onMouseEnter={() => {
                if (!readOnly) setHoverValue(starValue)
              }}
              onKeyDown={(event) => handleKeyDown(index, event)}
              className={cn(
                'inline-flex size-8 items-center justify-center rounded-am-sm transition-transform',
                !readOnly &&
                  'cursor-pointer hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus',
                readOnly && 'cursor-default',
              )}
            >
              <StarIcon
                aria-hidden="true"
                className={cn(
                  'size-5 transition-colors',
                  isFilled ? 'fill-current text-am-warning' : 'text-am-muted',
                )}
              />
            </button>
          )
        })}
      </div>
    </div>
  )
}
