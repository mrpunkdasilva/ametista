import type { VariantProps } from 'class-variance-authority'
import {
  useId,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FocusEvent,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { useControllableState } from '../../hooks'
import { cn } from '../../lib/cn'
import { Box, Span, VisuallyHidden } from '../../primitives'
import { Field } from '../field/field'
import { CloseIcon } from '../icon'
import { inputVariants } from '../input/input'

export interface CurrencyFormatMetadata {
  symbol: string
  decimalSeparator: string
  groupSeparator: string
  fractionDigits: number
}

export interface CurrencyInputProps
  extends
    Omit<
      InputHTMLAttributes<HTMLInputElement>,
      'size' | 'prefix' | 'value' | 'defaultValue' | 'onChange' | 'type'
    >,
    VariantProps<typeof inputVariants> {
  /** Field label associated with the currency input. */
  label: string
  /** Visually hides the label while keeping it accessible to screen readers. */
  hideLabel?: boolean
  /** Helper text displayed below the input. */
  hint?: string
  /** Validation error message displayed below the input. */
  error?: string
  /** BCP 47 locale tag used for formatting and decimal parsing (defaults to `'en-US'`). */
  locale?: string
  /** ISO 4217 currency code (defaults to `'USD'`). */
  currency?: string
  /** Controlled numeric value in major currency units (e.g. `1234.56`). */
  value?: number | null
  /** Initial uncontrolled numeric value. */
  defaultValue?: number | null
  /** Callback fired whenever the numeric value changes. */
  onValueChange?: (value: number | null, formatted: string) => void
  /** Minimum allowed numeric value (enforced on blur and ArrowDown stepping). */
  min?: number
  /** Maximum allowed numeric value (enforced on blur and ArrowUp stepping). */
  max?: number
  /** Increment/decrement step used with ArrowUp/ArrowDown keys (defaults to `1`). */
  step?: number
  /** Allows negative currency values. */
  allowNegative?: boolean
  /** Displays a clear button when a value is present. */
  clearable?: boolean
  /** Accessible label for the clear button. */
  clearLabel?: string
  /** Displays the ISO currency code badge inside the trailing slot. */
  showCurrencyCode?: boolean
  /** Optional leading decorative icon or element. */
  prefix?: ReactNode
  /** Additional classes applied to the input wrapper container. */
  containerClassName?: string
}

/** Extracts localized symbol, separators, and fraction digits for a locale and currency. */
export function getCurrencyMetadata(locale = 'en-US', currency = 'USD'): CurrencyFormatMetadata {
  const formatter = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
  })
  const resolved = formatter.resolvedOptions()
  const parts = formatter.formatToParts(1234.5)

  const symbol = parts.find((part) => part.type === 'currency')?.value ?? currency
  const decimalSeparator = parts.find((part) => part.type === 'decimal')?.value ?? '.'
  const groupSeparator = parts.find((part) => part.type === 'group')?.value ?? ','
  const fractionDigits = resolved.maximumFractionDigits ?? 2

  return { symbol, decimalSeparator, groupSeparator, fractionDigits }
}

/** Formats a numeric value using `Intl.NumberFormat` with normalized spaces. */
export function formatCurrencyValue(
  value: number | null | undefined,
  { locale = 'en-US', currency = 'USD' }: { locale?: string; currency?: string } = {},
): string {
  if (value === null || value === undefined || Number.isNaN(value)) return ''
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
  })
    .format(value)
    .replace(/\u00A0/g, ' ')
}

function roundToPrecision(value: number, fractionDigits: number): number {
  const factor = 10 ** fractionDigits
  return Math.round(value * factor) / factor
}

function formatEditableNumber(
  value: number | null | undefined,
  metadata: CurrencyFormatMetadata,
): string {
  if (value === null || value === undefined || Number.isNaN(value)) return ''
  if (metadata.fractionDigits === 0) {
    return String(Math.round(value))
  }
  const fixed = value.toFixed(metadata.fractionDigits)
  return metadata.decimalSeparator === '.' ? fixed : fixed.replace('.', metadata.decimalSeparator)
}

/** Parses a localized or raw numeric currency input string into a number or `null`. */
export function parseLocaleCurrency(
  rawInput: string,
  metadata: CurrencyFormatMetadata,
  allowNegative = false,
): number | null {
  const trimmed = rawInput.trim()
  if (!trimmed) return null

  const isNegative = allowNegative && trimmed.startsWith('-')
  const sanitized = trimmed.replace(/[^\d.,]/g, '')
  if (!sanitized) return null

  if (metadata.fractionDigits === 0) {
    const integerDigits = sanitized.replace(/[.,]/g, '')
    if (!integerDigits) return null
    const parsed = Number(integerDigits)
    if (Number.isNaN(parsed)) return null
    return isNegative ? -parsed : parsed
  }

  const { decimalSeparator } = metadata
  const otherSeparator = decimalSeparator === ',' ? '.' : ','

  let normalized: string
  if (sanitized.includes(decimalSeparator)) {
    const lastIndex = sanitized.lastIndexOf(decimalSeparator)
    const intPart = sanitized.slice(0, lastIndex).replace(/[.,]/g, '')
    const fracPart = sanitized
      .slice(lastIndex + 1)
      .replace(/[.,]/g, '')
      .slice(0, metadata.fractionDigits)
    normalized = `${intPart || '0'}.${fracPart}`
  } else if (sanitized.includes(otherSeparator)) {
    const lastIndex = sanitized.lastIndexOf(otherSeparator)
    const trailing = sanitized.slice(lastIndex + 1).replace(/[.,]/g, '')
    if (trailing.length > 0 && trailing.length <= metadata.fractionDigits) {
      const intPart = sanitized.slice(0, lastIndex).replace(/[.,]/g, '')
      normalized = `${intPart || '0'}.${trailing}`
    } else {
      normalized = sanitized.replace(/[.,]/g, '')
    }
  } else {
    normalized = sanitized
  }

  if (!normalized || normalized === '.') return null
  const parsed = Number(normalized)
  if (Number.isNaN(parsed)) return null

  const rounded = roundToPrecision(parsed, metadata.fractionDigits)
  return isNegative && rounded !== 0 ? -rounded : rounded
}

function clampValue(value: number, min?: number, max?: number): number {
  let next = value
  if (min !== undefined && next < min) next = min
  if (max !== undefined && next > max) next = max
  return next
}

/**
 * Locale-aware currency input that displays formatted currency at rest,
 * exposes clean numeric editing on focus, and preserves accessible Field semantics.
 */
export function CurrencyInput({
  label,
  hideLabel,
  hint,
  error,
  locale = 'en-US',
  currency = 'USD',
  value: controlledValue,
  defaultValue = null,
  onValueChange,
  min,
  max,
  step = 1,
  allowNegative = false,
  clearable = false,
  clearLabel = 'Clear amount',
  showCurrencyCode = true,
  variant = 'default',
  size = 'md',
  prefix,
  containerClassName,
  className,
  id,
  required,
  disabled,
  readOnly,
  placeholder,
  onFocus,
  onBlur,
  onKeyDown,
  ...props
}: CurrencyInputProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const skipNextFocusSyncRef = useRef(false)
  const currencyCodeId = useId()
  const [isFocused, setIsFocused] = useState(false)
  const [draftText, setDraftText] = useState('')
  const [announcement, setAnnouncement] = useState('')

  const metadata = useMemo(() => getCurrencyMetadata(locale, currency), [locale, currency])

  const [numericValue, setNumericValue] = useControllableState<number | null>({
    value: controlledValue,
    defaultValue,
  })

  const formattedDisplay = useMemo(
    () => formatCurrencyValue(numericValue, { locale, currency }),
    [numericValue, locale, currency],
  )

  const resolvedPlaceholder = placeholder ?? formatCurrencyValue(0, { locale, currency })

  const commitValue = (nextValue: number | null) => {
    const formatted = formatCurrencyValue(nextValue, { locale, currency })
    setNumericValue(nextValue)
    onValueChange?.(nextValue, formatted)
  }

  const handleFocus = (event: FocusEvent<HTMLInputElement>) => {
    setIsFocused(true)
    if (skipNextFocusSyncRef.current) {
      skipNextFocusSyncRef.current = false
      setDraftText('')
    } else {
      setDraftText(formatEditableNumber(numericValue, metadata))
    }
    setAnnouncement('')
    onFocus?.(event)
  }

  const handleBlur = (event: FocusEvent<HTMLInputElement>) => {
    setIsFocused(false)
    const parsed = parseLocaleCurrency(draftText, metadata, allowNegative)
    if (parsed === null) {
      commitValue(null)
      setDraftText('')
    } else {
      const clamped = roundToPrecision(clampValue(parsed, min, max), metadata.fractionDigits)
      commitValue(clamped)
      setDraftText(formatEditableNumber(clamped, metadata))
      if (clamped !== parsed) {
        setAnnouncement(`Adjusted to ${formatCurrencyValue(clamped, { locale, currency })}.`)
      }
    }
    onBlur?.(event)
  }

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const raw = event.target.value
    setDraftText(raw)
    const parsed = parseLocaleCurrency(raw, metadata, allowNegative)
    commitValue(parsed)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (!disabled && !readOnly && (event.key === 'ArrowUp' || event.key === 'ArrowDown')) {
      event.preventDefault()
      const delta = event.key === 'ArrowUp' ? step : -step
      const base = numericValue ?? 0
      const effectiveMin = allowNegative ? min : Math.max(0, min ?? 0)
      const next = roundToPrecision(
        clampValue(base + delta, effectiveMin, max),
        metadata.fractionDigits,
      )
      commitValue(next)
      setDraftText(formatEditableNumber(next, metadata))
    }
    onKeyDown?.(event)
  }

  const handleClear = () => {
    commitValue(null)
    setDraftText('')
    setAnnouncement('Amount cleared.')
    skipNextFocusSyncRef.current = true
    inputRef.current?.focus()
  }

  const hasClearButton = Boolean(clearable && numericValue !== null && !disabled && !readOnly)
  const hasTrailingSlot = hasClearButton || showCurrencyCode

  return (
    <Field
      label={label}
      hideLabel={hideLabel}
      hint={hint}
      error={error}
      required={required}
      id={id}
    >
      {({ id: inputId, describedBy, invalid, required: isRequired }) => {
        const mergedDescribedBy =
          [describedBy, showCurrencyCode ? currencyCodeId : undefined].filter(Boolean).join(' ') ||
          undefined

        return (
          <Box className={cn('relative w-full', containerClassName)}>
            {prefix ? (
              <Span
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-am-muted"
              >
                {prefix}
              </Span>
            ) : null}

            <input
              ref={inputRef}
              id={inputId}
              type="text"
              inputMode={metadata.fractionDigits === 0 ? 'numeric' : 'decimal'}
              disabled={disabled}
              readOnly={readOnly}
              required={isRequired}
              placeholder={resolvedPlaceholder}
              value={isFocused ? draftText : formattedDisplay}
              onFocus={handleFocus}
              onBlur={handleBlur}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              aria-invalid={invalid || undefined}
              aria-describedby={mergedDescribedBy}
              className={cn(
                inputVariants({ variant, size }),
                'tabular-nums',
                Boolean(prefix) && 'pl-10',
                hasClearButton && showCurrencyCode
                  ? 'pr-20'
                  : hasTrailingSlot
                    ? 'pr-14'
                    : undefined,
                className,
              )}
              {...props}
            />

            {hasTrailingSlot ? (
              <div className="pointer-events-none absolute top-1/2 right-2.5 flex -translate-y-1/2 items-center gap-1.5">
                {hasClearButton ? (
                  <button
                    type="button"
                    aria-label={clearLabel}
                    onClick={handleClear}
                    className="pointer-events-auto inline-flex size-7 items-center justify-center rounded-am-sm text-am-muted transition-colors hover:bg-am-surface-muted hover:text-am-foreground focus-visible:outline-2 focus-visible:outline-am-focus"
                  >
                    <CloseIcon aria-hidden="true" className="size-3.5" />
                  </button>
                ) : null}
                {showCurrencyCode ? (
                  <span
                    id={currencyCodeId}
                    className="rounded-am-sm bg-am-surface-muted px-1.5 py-0.5 font-am-mono text-xs font-medium text-am-muted"
                  >
                    {currency}
                  </span>
                ) : null}
              </div>
            ) : null}

            <VisuallyHidden role="status" aria-live="polite" aria-atomic="true">
              {announcement}
            </VisuallyHidden>
          </Box>
        )
      }}
    </Field>
  )
}
