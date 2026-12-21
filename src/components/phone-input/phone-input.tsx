import { cva, type VariantProps } from 'class-variance-authority'
import type { ChangeEvent, InputHTMLAttributes } from 'react'
import { useId } from 'react'
import { useControllableState } from '../../hooks'
import { cn } from '../../lib/cn'
import { Field } from '../field/field'
import { ChevronDownIcon, PhoneIcon } from '../icon'

export interface PhoneCountry {
  /** ISO 3166-1 alpha-2 country code (e.g. `'BR'`, `'US'`). */
  code: string
  /** Human-readable country name shown in the selector options. */
  name: string
  /** International dialing prefix including `'+'` (e.g. `'+55'`). */
  dialCode: string
  /** Optional display mask using `'9'` as digit placeholders. */
  mask?: string
  /** Maximum number of national digits accepted for this country. */
  maxLength?: number
}

export interface PhoneInputChangeDetails {
  /** Selected ISO country code. */
  countryCode: string
  /** Selected dial code (e.g. `'+55'`). */
  dialCode: string
  /** Unformatted national digits only. */
  nationalNumber: string
  /** Formatted display value inside the input. */
  formattedValue: string
  /** Full E.164 phone string (e.g. `'+5511987654321'`), or `''` when empty. */
  e164: string
}

export const DEFAULT_PHONE_COUNTRIES: readonly PhoneCountry[] = [
  { code: 'BR', name: 'Brazil', dialCode: '+55', mask: '(99) 99999-9999', maxLength: 11 },
  { code: 'US', name: 'United States', dialCode: '+1', mask: '(999) 999-9999', maxLength: 10 },
  { code: 'PT', name: 'Portugal', dialCode: '+351', mask: '999 999 999', maxLength: 9 },
  { code: 'ES', name: 'Spain', dialCode: '+34', mask: '999 999 999', maxLength: 9 },
  { code: 'AR', name: 'Argentina', dialCode: '+54', mask: '99 9999-9999', maxLength: 10 },
  { code: 'MX', name: 'Mexico', dialCode: '+52', mask: '99 9999 9999', maxLength: 10 },
  { code: 'GB', name: 'United Kingdom', dialCode: '+44', mask: '9999 999999', maxLength: 10 },
  { code: 'DE', name: 'Germany', dialCode: '+49', mask: '999 99999999', maxLength: 11 },
  { code: 'FR', name: 'France', dialCode: '+33', mask: '9 99 99 99 99', maxLength: 9 },
  { code: 'CL', name: 'Chile', dialCode: '+56', mask: '9 9999 9999', maxLength: 9 },
  { code: 'CO', name: 'Colombia', dialCode: '+57', mask: '999 999 9999', maxLength: 10 },
]

const phoneContainerVariants = cva(
  'flex w-full items-stretch overflow-hidden rounded-am-md border text-sm text-am-foreground shadow-am-sm transition-colors focus-within:border-am-primary focus-within:ring-2 focus-within:ring-am-primary/20',
  {
    variants: {
      variant: {
        default: 'border-am-border bg-am-surface hover:border-am-muted',
        filled:
          'border-transparent bg-am-surface-muted hover:border-am-border focus-within:bg-am-surface',
      },
      size: {
        sm: 'h-9 text-xs',
        md: 'h-[var(--am-control-height)] text-sm',
        lg: 'h-12 text-base',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'md',
    },
  },
)

function stripNonDigits(raw: string): string {
  return raw.replace(/\D/g, '')
}

function resolveCountryMask(digits: string, country: PhoneCountry): string | undefined {
  if (country.code === 'BR') {
    return digits.length > 10 ? '(99) 99999-9999' : '(99) 9999-9999'
  }
  return country.mask
}

/** Formats national digits according to the country mask while preserving cursor predictability. */
export function formatPhoneNumber(rawValue: string, country: PhoneCountry): string {
  let digits = stripNonDigits(rawValue)
  if (!digits) return ''

  if (country.maxLength !== undefined) {
    digits = digits.slice(0, country.maxLength)
  }

  const mask = resolveCountryMask(digits, country)
  if (!mask) return digits

  let formatted = ''
  let pendingLiterals = ''
  let digitIndex = 0

  for (let i = 0; i < mask.length; i += 1) {
    const token = mask[i]
    if (token !== '9') {
      pendingLiterals += token
      continue
    }

    if (digitIndex >= digits.length) {
      break
    }

    formatted += pendingLiterals + digits[digitIndex]
    pendingLiterals = ''
    digitIndex += 1
  }

  return formatted
}

function detectCountryFromInternationalInput(
  rawValue: string,
  countries: readonly PhoneCountry[],
): { country: PhoneCountry; nationalDigits: string } | null {
  const trimmed = rawValue.trim()
  if (!trimmed.startsWith('+')) return null

  const normalized = '+' + stripNonDigits(trimmed)
  const sorted = [...countries].sort((a, b) => b.dialCode.length - a.dialCode.length)
  const matched = sorted.find((country) => normalized.startsWith(country.dialCode))
  if (!matched) return null

  return {
    country: matched,
    nationalDigits: normalized.slice(matched.dialCode.length),
  }
}

export interface PhoneInputProps
  extends
    Omit<
      InputHTMLAttributes<HTMLInputElement>,
      'size' | 'value' | 'defaultValue' | 'onChange' | 'type'
    >,
    VariantProps<typeof phoneContainerVariants> {
  /** Visible label associated with the phone number field. */
  label: string
  /** Visually hides the label while keeping it accessible to screen readers. */
  hideLabel?: boolean
  /** Accessible label for the country code selector. */
  countryLabel?: string
  /** Available countries for the dial code selector. */
  countries?: readonly PhoneCountry[]
  /** Controlled ISO country code (e.g. `'BR'`). */
  countryCode?: string
  /** Initial uncontrolled ISO country code. */
  defaultCountryCode?: string
  /** Callback fired when the selected country changes. */
  onCountryChange?: (country: PhoneCountry) => void
  /** Controlled national phone number value (formatted or raw digits). */
  value?: string
  /** Initial uncontrolled national phone number value. */
  defaultValue?: string
  /** Callback fired with the formatted display value and normalized phone metadata. */
  onValueChange?: (value: string, details: PhoneInputChangeDetails) => void
  /** Native change handler for the phone `<input>`. */
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void
  /** Form field name for the country `<select>`. */
  countryName?: string
  /** Automatically formats national digits using the selected country mask. */
  formatNumber?: boolean
  /** Shows a decorative phone icon inside the text input. */
  showIcon?: boolean
  /** Helper text displayed below the input. */
  hint?: string
  /** Validation error message displayed below the input. */
  error?: string
  /** Additional classes applied to the outer field wrapper. */
  containerClassName?: string
}

/**
 * Accessible composite phone number input combining a native country code selector
 * with a formatted national telephone input and zero-CLS layout stability.
 */
export function PhoneInput({
  label,
  hideLabel = false,
  countryLabel = 'Country code',
  countries = DEFAULT_PHONE_COUNTRIES,
  countryCode,
  defaultCountryCode = countries[0]?.code ?? 'BR',
  onCountryChange,
  value,
  defaultValue = '',
  onValueChange,
  onChange,
  countryName,
  formatNumber = true,
  showIcon = true,
  variant = 'default',
  size = 'md',
  hint,
  error,
  required,
  disabled = false,
  id,
  placeholder,
  className,
  containerClassName,
  ...props
}: PhoneInputProps) {
  const countrySelectId = useId()

  const [selectedCode, setSelectedCode] = useControllableState<string>({
    value: countryCode,
    defaultValue: defaultCountryCode,
  })

  const selectedCountry =
    countries.find((country) => country.code === selectedCode) ??
    countries[0] ??
    DEFAULT_PHONE_COUNTRIES[0]

  const normalizeDisplay = (raw: string, country: PhoneCountry) => {
    if (!formatNumber) {
      const digits = stripNonDigits(raw)
      return country.maxLength !== undefined ? digits.slice(0, country.maxLength) : digits
    }
    return formatPhoneNumber(raw, country)
  }

  const [rawValue, setRawValue] = useControllableState<string>({
    value: value !== undefined ? normalizeDisplay(value, selectedCountry) : undefined,
    defaultValue: normalizeDisplay(defaultValue, selectedCountry),
  })

  const displayValue = normalizeDisplay(rawValue, selectedCountry)

  const buildDetails = (formatted: string, country: PhoneCountry): PhoneInputChangeDetails => {
    const nationalNumber = stripNonDigits(formatted)
    return {
      countryCode: country.code,
      dialCode: country.dialCode,
      nationalNumber,
      formattedValue: formatted,
      e164: nationalNumber ? `${country.dialCode}${nationalNumber}` : '',
    }
  }

  const handleCountrySelect = (event: ChangeEvent<HTMLSelectElement>) => {
    const nextCountry = countries.find((item) => item.code === event.target.value)
    if (!nextCountry) return

    setSelectedCode(nextCountry.code)
    onCountryChange?.(nextCountry)

    const nextFormatted = normalizeDisplay(displayValue, nextCountry)
    setRawValue(nextFormatted)
    onValueChange?.(nextFormatted, buildDetails(nextFormatted, nextCountry))
  }

  const handleNumberChange = (event: ChangeEvent<HTMLInputElement>) => {
    const inputText = event.target.value
    const detected = detectCountryFromInternationalInput(inputText, countries)

    const activeCountry = detected ? detected.country : selectedCountry
    const sourceDigits = detected ? detected.nationalDigits : inputText

    if (detected && detected.country.code !== selectedCountry.code) {
      setSelectedCode(detected.country.code)
      onCountryChange?.(detected.country)
    }

    const nextFormatted = normalizeDisplay(sourceDigits, activeCountry)
    setRawValue(nextFormatted)
    onValueChange?.(nextFormatted, buildDetails(nextFormatted, activeCountry))
    onChange?.(event)
  }

  const resolvedPlaceholder =
    placeholder ?? (selectedCountry.mask ? selectedCountry.mask.replace(/9/g, '0') : '000000000')

  return (
    <Field
      label={label}
      hideLabel={hideLabel}
      hint={hint}
      error={error}
      required={required}
      id={id}
      className={containerClassName}
    >
      {({ id: inputId, describedBy, invalid, required: isRequired }) => (
        <div
          className={cn(
            phoneContainerVariants({ variant, size }),
            invalid &&
              'border-am-danger focus-within:border-am-danger focus-within:ring-am-danger/20',
            disabled && 'cursor-not-allowed bg-am-surface-muted/60 opacity-60',
            className,
          )}
        >
          <div className="relative flex shrink-0 items-center border-r border-am-border bg-am-surface-muted/50">
            <select
              id={countrySelectId}
              name={countryName}
              aria-label={countryLabel}
              aria-describedby={describedBy}
              value={selectedCountry.code}
              disabled={disabled}
              onChange={handleCountrySelect}
              className="peer absolute inset-0 size-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
            >
              {countries.map((country) => (
                <option key={country.code} value={country.code}>
                  {country.name} ({country.dialCode})
                </option>
              ))}
            </select>
            <span
              aria-hidden="true"
              className="pointer-events-none inline-flex h-full min-w-[5.5rem] items-center justify-between gap-1.5 px-3 font-medium text-am-foreground transition-colors peer-hover:bg-am-surface-muted peer-focus-visible:ring-2 peer-focus-visible:ring-am-focus peer-focus-visible:ring-inset"
            >
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <span className="text-xs font-semibold text-am-muted">{selectedCountry.code}</span>
                <span>{selectedCountry.dialCode}</span>
              </span>
              <ChevronDownIcon className="size-3.5 shrink-0 text-am-muted" />
            </span>
          </div>

          <div className="relative flex min-w-0 flex-1 items-center">
            {showIcon ? (
              <PhoneIcon
                aria-hidden="true"
                className="pointer-events-none absolute left-3 size-4 shrink-0 text-am-muted"
              />
            ) : null}
            <input
              id={inputId}
              type="tel"
              inputMode="tel"
              autoComplete="tel-national"
              value={displayValue}
              onChange={handleNumberChange}
              placeholder={resolvedPlaceholder}
              required={isRequired}
              disabled={disabled}
              aria-invalid={invalid || undefined}
              aria-describedby={describedBy}
              className={cn(
                'size-full bg-transparent pr-3.5 text-am-foreground placeholder:text-am-muted focus-visible:outline-none disabled:cursor-not-allowed',
                showIcon ? 'pl-9' : 'pl-3.5',
              )}
              {...props}
            />
          </div>
        </div>
      )}
    </Field>
  )
}
