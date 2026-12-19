import type { VariantProps } from 'class-variance-authority'
import type { ChangeEvent, InputHTMLAttributes, ReactNode } from 'react'
import { useControllableState } from '../../hooks'
import { cn } from '../../lib/cn'
import { Box, Span } from '../../primitives'
import { Field } from '../field/field'
import { inputVariants } from '../input/input'

export type MaskPreset = 'cpf' | 'cnpj' | 'phone' | 'cep' | 'card' | 'date' | 'currency'
export type MaskPatternOrFormatter = MaskPreset | string | ((rawValue: string) => string)

const MASK_PATTERNS: Record<Exclude<MaskPreset, 'phone' | 'currency'>, string> = {
  cpf: '999.999.999-99',
  cnpj: '99.999.999/9999-99',
  cep: '99999-999',
  card: '9999 9999 9999 9999',
  date: '99/99/9999',
}

const NUMERIC_PRESETS = new Set<MaskPreset>([
  'cpf',
  'cnpj',
  'phone',
  'cep',
  'card',
  'date',
  'currency',
])

function isMaskToken(token: string): boolean {
  return token === '9' || token === '#' || token === 'a' || token === 'A' || token === '*'
}

function matchesMaskToken(char: string, token: string): boolean {
  if (token === '9' || token === '#') return /\d/.test(char)
  if (token === 'a' || token === 'A') return /[a-zA-Z]/.test(char)
  if (token === '*') return /[a-zA-Z0-9]/.test(char)
  return false
}

function resolveMaskPattern(rawValue: string, mask: MaskPreset | string): string {
  if (mask === 'phone') {
    const digits = rawValue.replace(/\D/g, '')
    return digits.length > 10 ? '(99) 99999-9999' : '(99) 9999-9999'
  }

  if (mask in MASK_PATTERNS) {
    return MASK_PATTERNS[mask as Exclude<MaskPreset, 'phone' | 'currency'>]
  }

  return mask
}

/** Formats raw digits into a localized currency string (2 decimal places, e.g. `R$ 1.234,56`). */
export function formatCurrencyMask(
  rawValue: string,
  { locale = 'pt-BR', currency = 'BRL' }: { locale?: string; currency?: string } = {},
): { masked: string; raw: string; numericValue: number } {
  const digits = rawValue.replace(/\D/g, '')
  if (!digits) {
    return { masked: '', raw: '', numericValue: 0 }
  }

  const numericValue = Number(digits) / 100
  const masked = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
    .format(numericValue)
    .replace(/\u00A0/g, ' ')

  return { masked, raw: digits, numericValue }
}

/** Strips non-alphanumeric mask characters from a formatted string. */
export function unmaskValue(value: string): string {
  return value.replace(/[^a-zA-Z0-9]/g, '')
}

/** Applies a preset, custom pattern (`9`/`#` = digit, `A`/`a` = letter, `*` = alphanumeric), or formatter function. */
export function applyInputMask(
  rawValue: string,
  mask: MaskPatternOrFormatter,
  currencyOptions?: { locale?: string; currency?: string },
): string {
  if (!rawValue) return ''

  if (typeof mask === 'function') {
    return mask(rawValue)
  }

  if (mask === 'currency') {
    return formatCurrencyMask(rawValue, currencyOptions).masked
  }

  const pattern = resolveMaskPattern(rawValue, mask)
  const cleanChars = unmaskValue(rawValue)
  if (!cleanChars) return ''

  let result = ''
  let pendingLiterals = ''
  let valueIndex = 0

  for (let i = 0; i < pattern.length; i += 1) {
    const token = pattern[i]

    if (!isMaskToken(token)) {
      pendingLiterals += token
      continue
    }

    while (valueIndex < cleanChars.length && !matchesMaskToken(cleanChars[valueIndex], token)) {
      valueIndex += 1
    }

    if (valueIndex >= cleanChars.length) {
      break
    }

    result += pendingLiterals + cleanChars[valueIndex]
    pendingLiterals = ''
    valueIndex += 1
  }

  return result
}

export interface MaskedInputProps
  extends
    Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'prefix' | 'value' | 'defaultValue'>,
    VariantProps<typeof inputVariants> {
  /** Preset mask name, custom pattern (`9`/`#` = digit, `A`/`a` = letter, `*` = alphanumeric), or formatter function. */
  mask: MaskPatternOrFormatter
  /** Locale used when `mask="currency"` (defaults to `'pt-BR'`). */
  locale?: string
  /** ISO 4217 currency code used when `mask="currency"` (defaults to `'BRL'`). */
  currency?: string
  /** Field label associated with the input. */
  label: string
  /** Visually hides the label while keeping it accessible to screen readers. */
  hideLabel?: boolean
  /** Helper text displayed below the input. */
  hint?: string
  /** Validation error message displayed below the input. */
  error?: string
  /** Controlled input value (masked or raw). */
  value?: string
  /** Initial uncontrolled input value (masked or raw). */
  defaultValue?: string
  /** Callback fired with both the masked display value and the unmasked raw value. */
  onValueChange?: (masked: string, raw: string) => void
  /** Callback fired with the parsed numeric value when using `mask="currency"`. */
  onNumericChange?: (numericValue: number) => void
  /** Decorative leading slot inside the input container. */
  prefix?: ReactNode
  /** Decorative trailing slot inside the input container. */
  suffix?: ReactNode
  /** Additional classes applied to the input wrapper container. */
  containerClassName?: string
}

/** Input component that enforces preset, custom, or currency masks with accessible Field integration. */
export function MaskedInput({
  mask,
  locale = 'pt-BR',
  currency = 'BRL',
  label,
  hideLabel,
  hint,
  error,
  variant = 'default',
  size = 'md',
  prefix,
  suffix,
  containerClassName,
  className,
  id,
  required,
  value,
  defaultValue,
  onValueChange,
  onNumericChange,
  onChange,
  inputMode,
  type = 'text',
  ...props
}: MaskedInputProps) {
  const currencyOptions = { locale, currency }

  const [currentValue, setCurrentValue] = useControllableState<string>({
    value: value !== undefined ? applyInputMask(value, mask, currencyOptions) : undefined,
    defaultValue:
      defaultValue !== undefined ? applyInputMask(defaultValue, mask, currencyOptions) : '',
  })

  const displayValue = applyInputMask(currentValue, mask, currencyOptions)
  const resolvedInputMode =
    inputMode ??
    (typeof mask === 'string' && NUMERIC_PRESETS.has(mask as MaskPreset) ? 'numeric' : undefined)

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (mask === 'currency') {
      const formatted = formatCurrencyMask(event.target.value, currencyOptions)
      setCurrentValue(formatted.masked)
      onValueChange?.(formatted.masked, formatted.raw)
      onNumericChange?.(formatted.numericValue)
      onChange?.(event)
      return
    }

    const masked = applyInputMask(event.target.value, mask, currencyOptions)
    const raw = unmaskValue(masked)
    setCurrentValue(masked)
    onValueChange?.(masked, raw)
    onChange?.(event)
  }

  return (
    <Field
      label={label}
      hideLabel={hideLabel}
      hint={hint}
      error={error}
      required={required}
      id={id}
    >
      {({ id: inputId, describedBy, invalid, required: isRequired }) => (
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
            id={inputId}
            type={type}
            inputMode={resolvedInputMode}
            value={displayValue}
            onChange={handleChange}
            required={isRequired}
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            className={cn(
              inputVariants({ variant, size }),
              Boolean(prefix) && 'pl-10',
              Boolean(suffix) && 'pr-10',
              className,
            )}
            {...props}
          />
          {suffix ? (
            <Span
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-am-muted"
            >
              {suffix}
            </Span>
          ) : null}
        </Box>
      )}
    </Field>
  )
}

export type CurrencyInputProps = Omit<MaskedInputProps, 'mask'>

/** Dedicated currency input built on top of `MaskedInput` with `mask="currency"`. */
export function CurrencyInput(props: CurrencyInputProps) {
  return <MaskedInput mask="currency" {...props} />
}
