import { type VariantProps } from 'class-variance-authority'
import { useId, useMemo, useState, type ChangeEvent, type InputHTMLAttributes } from 'react'
import { useControllableState } from '../../hooks'
import { cn } from '../../lib/cn'
import { VisuallyHidden } from '../../primitives'
import { Field } from '../field/field'
import { CheckIcon, EyeIcon, EyeOffIcon, LockIcon } from '../icon'
import { inputVariants } from '../input/input'

export type PasswordStrengthScore = 0 | 1 | 2 | 3 | 4

export interface PasswordRequirement {
  /** Unique identifier for the password rule. */
  id: string
  /** Human-readable requirement label. */
  label: string
  /** Whether the current password satisfies this requirement. */
  met: boolean
}

export interface PasswordStrengthResult {
  /** Strength score from 0 (empty/very weak) to 4 (strong). */
  score: PasswordStrengthScore
  /** Human-readable strength description. */
  label: string
  /** Optional list of individual rule evaluations. */
  requirements?: readonly PasswordRequirement[]
}

export interface PasswordInputProps
  extends
    Omit<
      InputHTMLAttributes<HTMLInputElement>,
      'type' | 'size' | 'value' | 'defaultValue' | 'onChange'
    >,
    VariantProps<typeof inputVariants> {
  /** Accessible label for the password field. */
  label: string
  /** Visually hides the label while keeping it accessible to screen readers. */
  hideLabel?: boolean
  /** Helper text displayed below the control. */
  hint?: string
  /** Validation error message displayed below the control. */
  error?: string
  /** Controlled password value. */
  value?: string
  /** Initial password value for uncontrolled usage. */
  defaultValue?: string
  /** Callback fired whenever the password value changes. */
  onChange?: (value: string) => void
  /** Displays the accessible strength meter below the input. */
  showStrength?: boolean
  /** Displays the checklist of password requirements when `showStrength` is enabled. */
  showRequirements?: boolean
  /** Minimum character length used by the default strength evaluator. */
  minLength?: number
  /** Custom strength evaluator overriding the built-in heuristic. */
  evaluateStrength?: (value: string) => PasswordStrengthResult
  /** Displays a decorative leading lock icon inside the input. */
  showLeadingIcon?: boolean
  /** Accessible label for the toggle button when password is hidden. */
  showPasswordLabel?: string
  /** Accessible label for the toggle button when password is visible. */
  hidePasswordLabel?: string
  /** Accessible label for the strength progressbar. */
  strengthMeterLabel?: string
  /** Prefix label shown before the strength state text. */
  strengthPrefixLabel?: string
  containerClassName?: string
}

/**
 * Evaluates password strength on a 0–4 scale using length and character-class diversity.
 */
export function evaluatePasswordStrength(value: string, minLength = 8): PasswordStrengthResult {
  const hasMinLength = value.length >= minLength
  const hasMixedCase = /[a-z]/.test(value) && /[A-Z]/.test(value)
  const hasNumber = /\d/.test(value)
  const hasSymbol = /[^a-zA-Z0-9]/.test(value)

  const requirements: PasswordRequirement[] = [
    { id: 'length', label: `Pelo menos ${minLength} caracteres`, met: hasMinLength },
    { id: 'case', label: 'Letras maiúsculas e minúsculas', met: hasMixedCase },
    { id: 'number', label: 'Pelo menos um número', met: hasNumber },
    { id: 'symbol', label: 'Pelo menos um símbolo', met: hasSymbol },
  ]

  if (!value) {
    return { score: 0, label: 'Digite uma senha', requirements }
  }

  const metCount = requirements.filter((req) => req.met).length
  const bonusLong = value.length >= minLength + 4 ? 1 : 0
  const rawScore = Math.min(4, Math.max(1, metCount + (metCount >= 3 ? bonusLong : 0)))
  const score = (hasMinLength ? rawScore : Math.min(2, rawScore)) as PasswordStrengthScore

  const labels: Record<PasswordStrengthScore, string> = {
    0: 'Digite uma senha',
    1: 'Fraca',
    2: 'Razoável',
    3: 'Boa',
    4: 'Forte',
  }

  return {
    score,
    label: labels[score],
    requirements,
  }
}

const segmentColors: Record<PasswordStrengthScore, string> = {
  0: 'bg-am-surface-muted',
  1: 'bg-am-danger',
  2: 'bg-am-warning',
  3: 'bg-am-primary',
  4: 'bg-am-success',
}

const labelColors: Record<PasswordStrengthScore, string> = {
  0: 'text-am-muted',
  1: 'text-am-danger',
  2: 'text-am-warning',
  3: 'text-am-primary',
  4: 'text-am-success',
}

/**
 * Accessible password field compliant with WCAG 2.2 AA (3.3.8 Accessible Authentication):
 * supports password-manager `autocomplete`, unrestricted paste, show/hide toggle,
 * and a zero-CLS strength meter with non-color-only indicators.
 */
export function PasswordInput({
  label,
  hideLabel,
  hint,
  error,
  value,
  defaultValue = '',
  onChange,
  showStrength = true,
  showRequirements = false,
  minLength = 8,
  evaluateStrength,
  showLeadingIcon = false,
  showPasswordLabel = 'Mostrar senha',
  hidePasswordLabel = 'Ocultar senha',
  strengthMeterLabel = 'Força da senha',
  strengthPrefixLabel = 'Força da senha:',
  variant = 'default',
  size = 'md',
  autoComplete,
  disabled = false,
  required = false,
  id,
  className,
  containerClassName,
  ...props
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false)
  const [currentValue, setCurrentValue] = useControllableState<string>({
    value,
    defaultValue,
    onChange,
  })

  const strengthId = useId()

  const strength = useMemo(() => {
    if (!showStrength) return null
    return evaluateStrength
      ? evaluateStrength(currentValue)
      : evaluatePasswordStrength(currentValue, minLength)
  }, [currentValue, evaluateStrength, minLength, showStrength])

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setCurrentValue(event.target.value)
  }

  const resolvedAutoComplete = autoComplete ?? (showStrength ? 'new-password' : 'current-password')

  return (
    <div className={cn('flex w-full flex-col gap-2', containerClassName)}>
      <Field
        label={label}
        hideLabel={hideLabel}
        hint={hint}
        error={error}
        required={required}
        id={id}
      >
        {({ id: inputId, describedBy, invalid, required: isRequired }) => {
          const combinedDescribedBy =
            [describedBy, showStrength ? strengthId : undefined].filter(Boolean).join(' ') ||
            undefined

          return (
            <div className="relative w-full">
              {showLeadingIcon ? (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-am-muted"
                >
                  <LockIcon className="size-4" />
                </span>
              ) : null}

              <input
                id={inputId}
                type={visible ? 'text' : 'password'}
                value={currentValue}
                disabled={disabled}
                required={isRequired}
                autoComplete={resolvedAutoComplete}
                aria-invalid={invalid || undefined}
                aria-describedby={combinedDescribedBy}
                onChange={handleChange}
                className={cn(
                  inputVariants({ variant, size }),
                  showLeadingIcon && 'pl-10',
                  'pr-11',
                  className,
                )}
                {...props}
              />

              <button
                type="button"
                disabled={disabled}
                aria-label={visible ? hidePasswordLabel : showPasswordLabel}
                aria-pressed={visible}
                aria-controls={inputId}
                onClick={() => setVisible((prev) => !prev)}
                className="absolute top-1/2 right-1.5 inline-flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-am-sm text-am-muted transition-colors hover:bg-am-surface-muted hover:text-am-foreground disabled:cursor-not-allowed disabled:opacity-50"
              >
                {visible ? (
                  <EyeOffIcon aria-hidden="true" className="size-4" />
                ) : (
                  <EyeIcon aria-hidden="true" className="size-4" />
                )}
              </button>
            </div>
          )
        }}
      </Field>

      {showStrength && strength ? (
        <div className="flex flex-col gap-2">
          <div
            role="progressbar"
            aria-label={strengthMeterLabel}
            aria-valuemin={0}
            aria-valuemax={4}
            aria-valuenow={strength.score}
            aria-valuetext={strength.label}
            className="grid grid-cols-4 gap-1.5"
          >
            {([1, 2, 3, 4] as const).map((segment) => {
              const active = strength.score >= segment
              return (
                <span
                  key={segment}
                  aria-hidden="true"
                  className={cn(
                    'h-1.5 rounded-am-full transition-colors',
                    active ? segmentColors[strength.score] : 'bg-am-surface-muted',
                  )}
                />
              )
            })}
          </div>

          <p id={strengthId} className="min-h-4 text-xs text-am-muted">
            <span>{strengthPrefixLabel} </span>
            <span className={cn('font-semibold', labelColors[strength.score])}>
              {strength.label}
            </span>
          </p>

          {showRequirements && strength.requirements && strength.requirements.length > 0 ? (
            <ul className="m-0 grid list-none grid-cols-1 gap-1 p-0 text-xs sm:grid-cols-2">
              {strength.requirements.map((req) => (
                <li
                  key={req.id}
                  className={cn(
                    'flex items-center gap-1.5',
                    req.met ? 'font-medium text-am-success' : 'text-am-muted',
                  )}
                >
                  <CheckIcon
                    aria-hidden="true"
                    className={cn('size-3.5 shrink-0', req.met ? 'opacity-100' : 'opacity-30')}
                  />
                  <span>{req.label}</span>
                </li>
              ))}
            </ul>
          ) : null}

          <VisuallyHidden role="status" aria-live="polite" aria-atomic="true">
            {currentValue ? `${strengthPrefixLabel} ${strength.label}` : ''}
          </VisuallyHidden>
        </div>
      ) : null}
    </div>
  )
}
