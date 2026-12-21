import { cva, type VariantProps } from 'class-variance-authority'
import { useId } from 'react'
import { AlertCircleIcon, CheckIcon } from '../icon'
import { useControllableState } from '../../hooks'
import { cn } from '../../lib/cn'

export const colorSwatchVariants = cva(
  'relative flex shrink-0 items-center justify-center border border-am-border/80 transition-transform',
  {
    variants: {
      size: {
        sm: 'size-7',
        md: 'size-9',
        lg: 'size-11',
      },
      shape: {
        circle: 'rounded-am-full',
        rounded: 'rounded-am-md',
        square: 'rounded-am-sm',
      },
    },
    defaultVariants: {
      size: 'md',
      shape: 'circle',
    },
  },
)

const iconSizeMap = {
  sm: 'size-3.5',
  md: 'size-4',
  lg: 'size-5',
} as const

export interface ColorSwatchOption {
  /** Unique value submitted or emitted when this swatch is selected. */
  value: string
  /** Human-readable color name announced to screen readers and shown in labels. */
  label: string
  /** Valid CSS color string (hex recommended for automatic contrast detection). */
  color: string
  /** Optional explicit checkmark tone when passing non-hex CSS values. */
  checkmarkTone?: 'auto' | 'light' | 'dark'
  /** Disables selection of this swatch. */
  disabled?: boolean
}

export interface ColorSwatchProps extends VariantProps<typeof colorSwatchVariants> {
  /** Accessible group label rendered in the fieldset legend. */
  label: string
  /** Color options available for selection. */
  options: readonly ColorSwatchOption[]
  /** Optional form field name for the underlying radio group. */
  name?: string
  /** Controlled selected value. */
  value?: string
  /** Initial selected value for uncontrolled usage. */
  defaultValue?: string
  /** Callback fired when the selected swatch changes. */
  onValueChange?: (value: string) => void
  /** Displays the currently selected color name beside the legend. */
  showSelectedLabel?: boolean
  /** Displays each swatch's visible text label below the swatch tile. */
  showOptionLabels?: boolean
  /** Optional helper text associated with the group. */
  hint?: string
  /** Optional error message announced via role="alert". */
  error?: string
  className?: string
}

export interface ColorSwatchItemProps extends VariantProps<typeof colorSwatchVariants> {
  /** Human-readable color name used as the button accessible label. */
  label: string
  /** Valid CSS color string. */
  color: string
  /** Whether the swatch is currently selected. */
  selected?: boolean
  /** Disables the swatch button. */
  disabled?: boolean
  /** Optional explicit checkmark tone override. */
  checkmarkTone?: 'auto' | 'light' | 'dark'
  onSelect?: () => void
  className?: string
}

function parseHexColor(color: string): [number, number, number] | null {
  const trimmed = color.trim()
  if (!trimmed.startsWith('#')) return null

  const hex = trimmed.slice(1)
  if (hex.length === 3 || hex.length === 4) {
    const r = Number.parseInt(hex[0] + hex[0], 16)
    const g = Number.parseInt(hex[1] + hex[1], 16)
    const b = Number.parseInt(hex[2] + hex[2], 16)
    if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return null
    return [r, g, b]
  }

  if (hex.length === 6 || hex.length === 8) {
    const r = Number.parseInt(hex.slice(0, 2), 16)
    const g = Number.parseInt(hex.slice(2, 4), 16)
    const b = Number.parseInt(hex.slice(4, 6), 16)
    if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return null
    return [r, g, b]
  }

  return null
}

function toLinearChannel(channel: number): number {
  const normalized = channel / 255
  return normalized <= 0.03928 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4
}

/**
 * Computes a high-contrast foreground color (`#000000` or `#FFFFFF`) from a hex color
 * using WCAG 2.x relative luminance.
 */
export function getContrastColor(
  color: string,
  tone: 'auto' | 'light' | 'dark' = 'auto',
): '#000000' | '#FFFFFF' {
  if (tone === 'light') return '#FFFFFF'
  if (tone === 'dark') return '#000000'

  const rgb = parseHexColor(color)
  if (!rgb) return '#FFFFFF'

  const luminance =
    0.2126 * toLinearChannel(rgb[0]) +
    0.7152 * toLinearChannel(rgb[1]) +
    0.0722 * toLinearChannel(rgb[2])

  return luminance > 0.179 ? '#000000' : '#FFFFFF'
}

/**
 * Standalone toggleable color swatch button with contrast-safe border,
 * focus-visible outline, and automatic luminance-aware checkmark indicator.
 */
export function ColorSwatchItem({
  label,
  color,
  selected = false,
  disabled = false,
  size = 'md',
  shape = 'circle',
  checkmarkTone = 'auto',
  onSelect,
  className,
}: ColorSwatchItemProps) {
  const resolvedSize = size ?? 'md'
  const checkmarkColor = getContrastColor(color, checkmarkTone)

  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-label={label}
      disabled={disabled}
      onClick={onSelect}
      style={{
        backgroundColor: color,
        boxShadow: 'inset 0 0 0 1px rgba(0, 0, 0, 0.18)',
      }}
      className={cn(
        colorSwatchVariants({ size: resolvedSize, shape }),
        'cursor-pointer hover:scale-105 active:scale-95',
        selected && 'ring-2 ring-am-primary ring-offset-2 ring-offset-am-surface',
        disabled && 'cursor-not-allowed opacity-45 hover:scale-100',
        className,
      )}
    >
      {selected ? (
        <CheckIcon
          aria-hidden="true"
          style={{ color: checkmarkColor }}
          className={cn(iconSizeMap[resolvedSize], 'shrink-0 stroke-[2.5]')}
        />
      ) : null}
    </button>
  )
}

/**
 * Accessible color swatch selector with native radio-group keyboard navigation,
 * contrast-safe inner/outer rings, and luminance-aware selection indicators.
 */
export function ColorSwatch({
  label,
  options,
  name,
  value,
  defaultValue = '',
  onValueChange,
  size = 'md',
  shape = 'circle',
  showSelectedLabel = true,
  showOptionLabels = false,
  hint,
  error,
  className,
}: ColorSwatchProps) {
  const generatedId = useId()
  const groupName = name ?? generatedId
  const hintId = `${generatedId}-hint`
  const errorId = `${generatedId}-error`
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(' ') || undefined

  const [selectedValue, setSelectedValue] = useControllableState({
    value,
    defaultValue,
    onChange: onValueChange,
  })

  const selectedOption = options.find((option) => option.value === selectedValue)
  const resolvedSize = size ?? 'md'

  return (
    <fieldset
      aria-describedby={describedBy}
      aria-invalid={Boolean(error) || undefined}
      className={cn('m-0 flex w-full flex-col gap-2.5 border-0 p-0', className)}
    >
      <legend className="flex flex-wrap items-baseline gap-2 text-sm font-medium text-am-foreground">
        <span>{label}</span>
        {showSelectedLabel && selectedOption ? (
          <span className="text-xs font-normal text-am-muted">{selectedOption.label}</span>
        ) : null}
      </legend>

      <div className="flex flex-wrap items-start gap-3">
        {options.map((option) => {
          const inputId = `${generatedId}-${option.value}`
          const isSelected = selectedValue === option.value
          const checkmarkColor = getContrastColor(option.color, option.checkmarkTone)

          return (
            <label
              key={option.value}
              htmlFor={inputId}
              className={cn(
                'group relative inline-flex cursor-pointer flex-col items-center gap-1.5',
                option.disabled && 'cursor-not-allowed opacity-45',
              )}
            >
              <input
                id={inputId}
                type="radio"
                name={groupName}
                value={option.value}
                checked={isSelected}
                disabled={option.disabled}
                onChange={() => setSelectedValue(option.value)}
                className="peer sr-only"
              />
              <span
                aria-hidden="true"
                style={{
                  backgroundColor: option.color,
                  boxShadow: 'inset 0 0 0 1px rgba(0, 0, 0, 0.18)',
                }}
                className={cn(
                  colorSwatchVariants({ size: resolvedSize, shape }),
                  'group-hover:scale-105 group-active:scale-95',
                  'peer-focus-visible:outline peer-focus-visible:outline-3 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-am-focus',
                  isSelected && 'ring-2 ring-am-primary ring-offset-2 ring-offset-am-surface',
                  option.disabled && 'group-hover:scale-100',
                )}
              >
                {isSelected ? (
                  <CheckIcon
                    aria-hidden="true"
                    style={{ color: checkmarkColor }}
                    className={cn(iconSizeMap[resolvedSize], 'shrink-0 stroke-[2.5]')}
                  />
                ) : null}
              </span>
              {showOptionLabels ? (
                <span className="max-w-16 truncate text-center text-xs text-am-foreground">
                  {option.label}
                </span>
              ) : (
                <span className="sr-only">{option.label}</span>
              )}
            </label>
          )
        })}
      </div>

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
    </fieldset>
  )
}
