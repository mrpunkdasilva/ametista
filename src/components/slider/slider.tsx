import { Slider as SliderPrimitive } from '@base-ui/react/slider'
import { cva, type VariantProps } from 'class-variance-authority'
import { useId } from 'react'
import { useControllableState } from '../../hooks'
import { cn } from '../../lib/cn'
import { AlertCircleIcon, MinusIcon, PlusIcon } from '../icon'

const trackVariants = cva('relative w-full rounded-am-full bg-am-border', {
  variants: {
    size: {
      sm: 'h-1.5',
      md: 'h-2',
    },
  },
  defaultVariants: {
    size: 'md',
  },
})

const thumbVariants = cva(
  [
    'relative block rounded-am-full border-2 border-am-primary bg-am-surface shadow-am-sm transition-transform',
    'hover:scale-110',
    'has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-am-focus',
    'data-[dragging]:scale-110 data-[disabled]:cursor-not-allowed data-[disabled]:border-am-muted',
    'after:absolute after:-inset-1.5 after:content-[""]',
  ],
  {
    variants: {
      size: {
        sm: 'size-5',
        md: 'size-6',
      },
    },
    defaultVariants: {
      size: 'md',
    },
  },
)

export type SliderValue = number | readonly number[]

export interface SliderProps<Value extends SliderValue = SliderValue> extends VariantProps<
  typeof trackVariants
> {
  /** Visible accessible label describing the slider control. */
  label: string
  /** Visually hides the label while keeping it accessible to screen readers. */
  hideLabel?: boolean
  /** Controlled slider value (number for single thumb, array for range). */
  value?: Value
  /** Initial uncontrolled slider value. Defaults to `min`. */
  defaultValue?: Value
  /** Callback fired whenever the slider value changes. */
  onValueChange?: (value: Value) => void
  /** Callback fired when a slider change is committed (e.g., pointer release or key press). */
  onValueCommitted?: (value: Value) => void
  /** Minimum allowed value. Defaults to `0`. */
  min?: number
  /** Maximum allowed value. Defaults to `100`. */
  max?: number
  /** Step increment between values. Defaults to `1`. */
  step?: number
  /** Larger step used by Page Up / Page Down and Shift + Arrow keys. Defaults to `10`. */
  largeStep?: number
  /** Minimum steps enforced between thumbs in a multi-thumb range slider. Defaults to `0`. */
  minStepsBetweenValues?: number
  /** Disables user interaction. */
  disabled?: boolean
  /** Form field name submitted with the slider input(s). */
  name?: string
  /** Custom base ID used to link hint and error descriptions. */
  id?: string
  /** Supporting helper text displayed below the slider. */
  hint?: string
  /** Validation error message displayed below the slider. */
  error?: string
  /** Displays the formatted current value next to the label. Defaults to `true`. */
  showValue?: boolean
  /** Displays min and max boundary labels below the track. */
  showRangeLabels?: boolean
  /** Renders click-only decrement/increment buttons for single-value sliders (WCAG 2.2 2.5.7). */
  showSteppers?: boolean
  /** Accessible label for the decrement stepper button when `showSteppers` is true. */
  decrementLabel?: string
  /** Accessible label for the increment stepper button when `showSteppers` is true. */
  incrementLabel?: string
  /** Custom formatter for displayed values and default `aria-valuetext`. */
  formatValue?: (value: number) => string
  /** `Intl.NumberFormat` options passed to Base UI value formatting when `formatValue` is omitted. */
  format?: Intl.NumberFormatOptions
  /** Locale used by `Intl.NumberFormat` when `formatValue` is omitted. */
  locale?: Intl.LocalesArgument
  /** Custom accessible labels per thumb for multi-thumb range sliders. */
  thumbLabels?: readonly string[]
  /** Custom `aria-valuetext` generator forwarded to each thumb input. */
  getAriaValueText?: (formattedValue: string, value: number, index: number) => string
  className?: string
}

function clampToRange(val: number, min: number, max: number, step: number): number {
  const stepped = Math.round((val - min) / step) * step + min
  const precision = Math.max(
    String(step).split('.')[1]?.length ?? 0,
    String(min).split('.')[1]?.length ?? 0,
  )
  const rounded = Number(stepped.toFixed(precision))
  return Math.min(max, Math.max(min, rounded))
}

/**
 * Accessible single-value or dual-thumb range slider built on Base UI Slider primitives.
 * Supports keyboard navigation, track click, optional stepper buttons, and tabular value output.
 */
export function Slider<Value extends SliderValue = SliderValue>({
  label,
  hideLabel = false,
  value,
  defaultValue,
  onValueChange,
  onValueCommitted,
  min = 0,
  max = 100,
  step = 1,
  largeStep = 10,
  minStepsBetweenValues = 0,
  disabled = false,
  name,
  id,
  hint,
  error,
  showValue = true,
  showRangeLabels = false,
  showSteppers = false,
  decrementLabel,
  incrementLabel,
  formatValue,
  format,
  locale,
  thumbLabels,
  getAriaValueText,
  size = 'md',
  className,
}: SliderProps<Value>) {
  const generatedId = useId()
  const baseId = id ?? generatedId
  const hintId = `${baseId}-hint`
  const errorId = `${baseId}-error`
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(' ') || undefined

  const resolvedDefault = (defaultValue ?? min) as Value
  const [currentValue, setCurrentValue] = useControllableState<Value>({
    value,
    defaultValue: resolvedDefault,
    onChange: onValueChange,
  })

  const thumbValues = Array.isArray(currentValue) ? currentValue : [currentValue as number]
  const isRange = thumbValues.length > 1

  const formatSingle = (val: number) => (formatValue ? formatValue(val) : String(val))

  const handleStep = (delta: number) => {
    if (disabled || isRange) return
    const next = clampToRange((thumbValues[0] ?? min) + delta, min, max, step) as Value
    setCurrentValue(next)
    onValueCommitted?.(next)
  }

  return (
    <div className={cn('flex w-full flex-col gap-2', className)}>
      <SliderPrimitive.Root
        value={currentValue}
        onValueChange={(next) => setCurrentValue(next as Value)}
        onValueCommitted={(next) => onValueCommitted?.(next as Value)}
        min={min}
        max={max}
        step={step}
        largeStep={largeStep}
        minStepsBetweenValues={minStepsBetweenValues}
        disabled={disabled}
        name={name}
        format={format}
        locale={locale}
        className="flex w-full flex-col gap-2"
      >
        <div className="flex items-center justify-between gap-3">
          <SliderPrimitive.Label
            className={cn(
              hideLabel ? 'sr-only' : 'text-sm font-medium text-am-foreground',
              disabled && !hideLabel && 'opacity-60',
            )}
          >
            {label}
          </SliderPrimitive.Label>

          {showValue ? (
            <SliderPrimitive.Value
              aria-live="off"
              className={cn(
                'min-w-[3ch] text-right font-am-mono text-sm font-semibold tabular-nums text-am-foreground',
                disabled && 'opacity-60',
              )}
            >
              {(formattedValues, rawValues) => {
                if (formatValue) {
                  return rawValues.map((raw) => formatValue(raw)).join(' – ')
                }
                return formattedValues.join(' – ')
              }}
            </SliderPrimitive.Value>
          ) : null}
        </div>

        <div className="flex items-center gap-3">
          {showSteppers && !isRange ? (
            <button
              type="button"
              disabled={disabled || (thumbValues[0] ?? min) <= min}
              aria-label={decrementLabel ?? `Decrease ${label}`}
              onClick={() => handleStep(-step)}
              className="inline-flex size-8 min-h-8 min-w-8 shrink-0 cursor-pointer items-center justify-center rounded-am-md border border-am-border bg-am-surface text-am-foreground transition-colors hover:bg-am-surface-muted disabled:cursor-not-allowed disabled:opacity-50"
            >
              <MinusIcon aria-hidden="true" className="size-4" />
            </button>
          ) : null}

          <SliderPrimitive.Control
            className={cn(
              'flex min-h-9 w-full flex-1 touch-none select-none items-center',
              disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer',
            )}
          >
            <SliderPrimitive.Track className={trackVariants({ size })}>
              <SliderPrimitive.Indicator className="rounded-am-full bg-am-primary" />
              {thumbValues.map((_, index) => {
                const defaultThumbLabel = isRange
                  ? `${label} (${thumbLabels?.[index] ?? (index === 0 ? 'Minimum' : index === 1 ? 'Maximum' : `Thumb ${index + 1}`)})`
                  : undefined

                return (
                  <SliderPrimitive.Thumb
                    key={index}
                    index={index}
                    aria-describedby={describedBy}
                    getAriaLabel={
                      isRange
                        ? (idx) =>
                            thumbLabels?.[idx]
                              ? `${label} (${thumbLabels[idx]})`
                              : (defaultThumbLabel ?? `${label} (${idx + 1})`)
                        : undefined
                    }
                    getAriaValueText={
                      getAriaValueText ??
                      (formatValue ? (_formatted, raw) => formatSingle(raw) : undefined)
                    }
                    className={thumbVariants({ size })}
                  />
                )
              })}
            </SliderPrimitive.Track>
          </SliderPrimitive.Control>

          {showSteppers && !isRange ? (
            <button
              type="button"
              disabled={disabled || (thumbValues[0] ?? min) >= max}
              aria-label={incrementLabel ?? `Increase ${label}`}
              onClick={() => handleStep(step)}
              className="inline-flex size-8 min-h-8 min-w-8 shrink-0 cursor-pointer items-center justify-center rounded-am-md border border-am-border bg-am-surface text-am-foreground transition-colors hover:bg-am-surface-muted disabled:cursor-not-allowed disabled:opacity-50"
            >
              <PlusIcon aria-hidden="true" className="size-4" />
            </button>
          ) : null}
        </div>
      </SliderPrimitive.Root>

      {showRangeLabels ? (
        <div className="flex items-center justify-between text-xs tabular-nums text-am-muted">
          <span>{formatSingle(min)}</span>
          <span>{formatSingle(max)}</span>
        </div>
      ) : null}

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
