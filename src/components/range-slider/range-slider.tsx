import { Slider } from '@base-ui/react/slider'
import { useId } from 'react'
import { useControllableState } from '../../hooks'
import { cn } from '../../lib/cn'
import { AlertCircleIcon, MinusIcon, PlusIcon } from '../icon'

export type RangeSliderValue = number | [number, number]

export interface RangeSliderMark {
  value: number
  label: string
}

export interface RangeSliderProps {
  /** Visible and accessible label describing the controlled range or value. */
  label: string
  /** Visually hides the label while keeping it available to assistive technology. */
  hideLabel?: boolean
  /** Optional supporting helper text shown beneath the slider. */
  hint?: string
  /** Validation error message displayed below the slider. */
  error?: string
  /** Controlled numeric value (single thumb) or `[min, max]` tuple (dual thumb). */
  value?: number | readonly [number, number]
  /** Initial uncontrolled value or `[min, max]` range. */
  defaultValue?: number | readonly [number, number]
  /** Forces dual-thumb mode even when `defaultValue` is omitted. */
  range?: boolean
  /** Minimum allowed slider value. */
  min?: number
  /** Maximum allowed slider value. */
  max?: number
  /** Step increment when moving the slider via pointer or arrow keys. */
  step?: number
  /** Larger step increment used for PageUp, PageDown, or Shift + Arrow keys. */
  largeStep?: number
  /** Minimum step gap enforced between thumbs in dual-thumb mode. */
  minStepsBetweenValues?: number
  /** Disables user interaction. */
  disabled?: boolean
  /** Displays formatted current value(s) in the header `<output>`. */
  showValue?: boolean
  /** Adds explicit `-` / `+` click buttons as a non-dragging alternative (WCAG 2.2 AA 2.5.7). */
  showStepControls?: boolean
  /** Custom formatter for displayed values and `aria-valuetext`. */
  formatValue?: (value: number) => string
  /** Accessible label(s) for individual thumbs (`[minLabel, maxLabel]` or single string). */
  thumbLabels?: readonly [string, string] | string
  /** Optional scale markers rendered beneath the track. */
  marks?: readonly RangeSliderMark[]
  /** Form field name forwarded to the underlying range input(s). */
  name?: string
  /** Callback fired whenever the value changes. */
  onValueChange?: (value: RangeSliderValue) => void
  /** Callback fired when a drag, click, or keyboard adjustment finishes. */
  onValueCommitted?: (value: RangeSliderValue) => void
  className?: string
}

function normalizeSliderOutput(next: number | readonly number[]): RangeSliderValue {
  if (Array.isArray(next)) {
    return [next[0] ?? 0, next[1] ?? next[0] ?? 0]
  }
  return next as number
}

/**
 * Accessible single-thumb or dual-thumb range slider built on Base UI `Slider`
 * with WCAG 2.2 AA target sizes (>= 24px thumbs, 44px track hit area),
 * single-click track jumps, keyboard navigation, and optional step buttons.
 */
export function RangeSlider({
  label,
  hideLabel = false,
  hint,
  error,
  value,
  defaultValue,
  range,
  min = 0,
  max = 100,
  step = 1,
  largeStep = 10,
  minStepsBetweenValues = 0,
  disabled = false,
  showValue = true,
  showStepControls = false,
  formatValue = (val) => String(val),
  thumbLabels,
  marks,
  name,
  onValueChange,
  onValueCommitted,
  className,
}: RangeSliderProps) {
  const baseId = useId()
  const hintId = `${baseId}-hint`
  const errorId = `${baseId}-error`

  const isDual = range ?? (Array.isArray(value) || Array.isArray(defaultValue))
  const fallbackDefault: RangeSliderValue = isDual ? [min, max] : min
  const resolvedDefault: RangeSliderValue =
    defaultValue !== undefined
      ? Array.isArray(defaultValue)
        ? [defaultValue[0], defaultValue[1]]
        : (defaultValue as number)
      : fallbackDefault

  const normalizedControlled: RangeSliderValue | undefined =
    value !== undefined
      ? Array.isArray(value)
        ? [value[0], value[1]]
        : (value as number)
      : undefined

  const [currentValue, setCurrentValue] = useControllableState<RangeSliderValue>({
    value: normalizedControlled,
    defaultValue: resolvedDefault,
    onChange: onValueChange,
  })

  const getThumbAriaLabel = (index: number) => {
    if (Array.isArray(thumbLabels)) {
      return thumbLabels[index] ?? label
    }
    if (typeof thumbLabels === 'string') {
      return thumbLabels
    }
    if (isDual) {
      return index === 0 ? `${label} minimum` : `${label} maximum`
    }
    return label
  }

  const clampStep = (target: number) =>
    Math.min(max, Math.max(min, Math.round(target / step) * step))

  const adjustThumb = (index: number, delta: number) => {
    if (disabled) return
    if (Array.isArray(currentValue)) {
      const minGap = minStepsBetweenValues * step
      const [low, high] = currentValue
      if (index === 0) {
        const nextLow = Math.min(high - minGap, clampStep(low + delta))
        const updated: [number, number] = [nextLow, high]
        setCurrentValue(updated)
        onValueCommitted?.(updated)
      } else {
        const nextHigh = Math.max(low + minGap, clampStep(high + delta))
        const updated: [number, number] = [low, nextHigh]
        setCurrentValue(updated)
        onValueCommitted?.(updated)
      }
    } else {
      const updated = clampStep((currentValue as number) + delta)
      setCurrentValue(updated)
      onValueCommitted?.(updated)
    }
  }

  const thumbClassName = cn(
    'flex size-6 items-center justify-center rounded-am-full border-2 border-am-primary bg-am-surface shadow-am-sm transition-transform',
    'hover:scale-110 active:scale-95',
    'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-am-focus',
    disabled && 'cursor-not-allowed border-am-muted hover:scale-100',
  )

  return (
    <div className={cn('flex w-full flex-col gap-1.5', className)}>
      <Slider.Root
        value={currentValue}
        min={min}
        max={max}
        step={step}
        largeStep={largeStep}
        minStepsBetweenValues={minStepsBetweenValues}
        disabled={disabled}
        name={name}
        thumbCollisionBehavior="push"
        onValueChange={(next) => {
          setCurrentValue(normalizeSliderOutput(next))
        }}
        onValueCommitted={(next) => {
          onValueCommitted?.(normalizeSliderOutput(next))
        }}
        className={cn('flex w-full flex-col gap-2', disabled && 'opacity-55')}
      >
        <div className="flex items-center justify-between gap-3">
          <Slider.Label
            className={hideLabel ? 'sr-only' : 'text-sm font-medium text-am-foreground'}
          >
            {label}
          </Slider.Label>

          {showValue ? (
            <Slider.Value className="text-sm font-semibold text-am-foreground tabular-nums">
              {(_formatted, values) =>
                values.length > 1
                  ? `${formatValue(values[0])} – ${formatValue(values[1])}`
                  : formatValue(values[0] ?? min)
              }
            </Slider.Value>
          ) : null}
        </div>

        <Slider.Control
          aria-describedby={
            [hint && hintId, error && errorId].filter(Boolean).join(' ') || undefined
          }
          className={cn(
            'relative flex min-h-11 w-full touch-none items-center select-none',
            disabled ? 'cursor-not-allowed' : 'cursor-pointer',
          )}
        >
          <Slider.Track className="relative h-2 w-full rounded-am-full bg-am-border">
            <Slider.Indicator
              className={cn('h-full rounded-am-full', error ? 'bg-am-danger' : 'bg-am-primary')}
            />
            {isDual ? (
              <>
                <Slider.Thumb
                  index={0}
                  getAriaLabel={getThumbAriaLabel}
                  getAriaValueText={(_formatted, val) => formatValue(val)}
                  className={thumbClassName}
                />
                <Slider.Thumb
                  index={1}
                  getAriaLabel={getThumbAriaLabel}
                  getAriaValueText={(_formatted, val) => formatValue(val)}
                  className={thumbClassName}
                />
              </>
            ) : (
              <Slider.Thumb
                getAriaLabel={getThumbAriaLabel}
                getAriaValueText={(_formatted, val) => formatValue(val)}
                className={thumbClassName}
              />
            )}
          </Slider.Track>
        </Slider.Control>

        {marks && marks.length > 0 ? (
          <div className="flex items-center justify-between gap-2 text-xs text-am-muted tabular-nums">
            {marks.map((mark) => (
              <span key={mark.value}>{mark.label}</span>
            ))}
          </div>
        ) : null}
      </Slider.Root>

      {showStepControls ? (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          {Array.isArray(currentValue) ? (
            <>
              <div className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={disabled || currentValue[0] <= min}
                  aria-label={`Decrease ${getThumbAriaLabel(0)}`}
                  onClick={() => adjustThumb(0, -step)}
                  className="inline-flex size-7 cursor-pointer items-center justify-center rounded-am-sm border border-am-border bg-am-surface text-am-foreground transition-colors hover:bg-am-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <MinusIcon aria-hidden="true" className="size-3.5" />
                </button>
                <button
                  type="button"
                  disabled={
                    disabled || currentValue[0] >= currentValue[1] - minStepsBetweenValues * step
                  }
                  aria-label={`Increase ${getThumbAriaLabel(0)}`}
                  onClick={() => adjustThumb(0, step)}
                  className="inline-flex size-7 cursor-pointer items-center justify-center rounded-am-sm border border-am-border bg-am-surface text-am-foreground transition-colors hover:bg-am-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <PlusIcon aria-hidden="true" className="size-3.5" />
                </button>
              </div>
              <div className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={
                    disabled || currentValue[1] <= currentValue[0] + minStepsBetweenValues * step
                  }
                  aria-label={`Decrease ${getThumbAriaLabel(1)}`}
                  onClick={() => adjustThumb(1, -step)}
                  className="inline-flex size-7 cursor-pointer items-center justify-center rounded-am-sm border border-am-border bg-am-surface text-am-foreground transition-colors hover:bg-am-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <MinusIcon aria-hidden="true" className="size-3.5" />
                </button>
                <button
                  type="button"
                  disabled={disabled || currentValue[1] >= max}
                  aria-label={`Increase ${getThumbAriaLabel(1)}`}
                  onClick={() => adjustThumb(1, step)}
                  className="inline-flex size-7 cursor-pointer items-center justify-center rounded-am-sm border border-am-border bg-am-surface text-am-foreground transition-colors hover:bg-am-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <PlusIcon aria-hidden="true" className="size-3.5" />
                </button>
              </div>
            </>
          ) : (
            <div className="inline-flex items-center gap-1.5">
              <button
                type="button"
                disabled={disabled || (currentValue as number) <= min}
                aria-label={`Decrease ${getThumbAriaLabel(0)}`}
                onClick={() => adjustThumb(0, -step)}
                className="inline-flex size-7 cursor-pointer items-center justify-center rounded-am-sm border border-am-border bg-am-surface text-am-foreground transition-colors hover:bg-am-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus disabled:cursor-not-allowed disabled:opacity-50"
              >
                <MinusIcon aria-hidden="true" className="size-3.5" />
              </button>
              <button
                type="button"
                disabled={disabled || (currentValue as number) >= max}
                aria-label={`Increase ${getThumbAriaLabel(0)}`}
                onClick={() => adjustThumb(0, step)}
                className="inline-flex size-7 cursor-pointer items-center justify-center rounded-am-sm border border-am-border bg-am-surface text-am-foreground transition-colors hover:bg-am-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus disabled:cursor-not-allowed disabled:opacity-50"
              >
                <PlusIcon aria-hidden="true" className="size-3.5" />
              </button>
            </div>
          )}
        </div>
      ) : null}

      {hint ? (
        <p id={hintId} className="m-0 text-xs text-am-muted">
          {hint}
        </p>
      ) : null}

      {error ? (
        <p
          id={errorId}
          role="alert"
          className="m-0 flex items-center gap-1.5 text-xs font-medium text-am-danger"
        >
          <AlertCircleIcon aria-hidden="true" className="size-3.5 shrink-0" />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  )
}
