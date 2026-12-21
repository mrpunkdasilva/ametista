import { cva, type VariantProps } from 'class-variance-authority'
import { useId, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { CloseIcon, LoaderIcon, SearchIcon } from '../icon'
import { cn } from '../../lib/cn'
import { VisuallyHidden } from '../../primitives'

const searchInputVariants = cva(
  'w-full rounded-am-md border text-am-foreground placeholder:text-am-muted shadow-am-sm transition-colors focus-visible:border-am-primary focus-visible:ring-2 focus-visible:ring-am-primary/20 disabled:cursor-not-allowed disabled:bg-am-surface-muted/60 disabled:opacity-60 [&::-webkit-search-cancel-button]:hidden',
  {
    variants: {
      variant: {
        default: 'border-am-border bg-am-surface hover:border-am-muted',
        filled:
          'border-transparent bg-am-surface-muted hover:border-am-border focus-visible:bg-am-surface',
      },
      size: {
        sm: 'h-9 pl-9 pr-9 text-xs',
        md: 'h-[var(--am-control-height)] pl-10 pr-10 text-sm',
        lg: 'h-12 pl-11 pr-11 text-base',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'md',
    },
  },
)

const submitButtonVariants = cva(
  'inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-am-md bg-am-primary font-semibold text-am-primary-fg transition-colors hover:bg-am-primary-hover active:bg-am-primary-active disabled:pointer-events-none disabled:opacity-55',
  {
    variants: {
      size: {
        sm: 'h-9 px-3 text-xs',
        md: 'h-[var(--am-control-height)] px-4 text-sm',
        lg: 'h-12 px-5 text-base',
      },
    },
    defaultVariants: {
      size: 'md',
    },
  },
)

export interface SearchBarProps extends VariantProps<typeof searchInputVariants> {
  /** Accessible label for the search landmark and input control. */
  label?: string
  /** Visually hides the label while keeping it accessible to assistive technologies. */
  hideLabel?: boolean
  /** Controlled query value. */
  value?: string
  /** Initial uncontrolled query value. */
  defaultValue?: string
  /** Callback fired when the input value changes or is cleared. */
  onChange?: (value: string) => void
  /** Callback fired when the search form is submitted. */
  onSearch?: (value: string) => void
  /** Callback fired when the clear button or Escape clears the input. */
  onClear?: () => void
  /** Input placeholder text. */
  placeholder?: string
  /** Accessible label for the clear button. */
  clearLabel?: string
  /** Visible text (or accessible label when `submitIconOnly`) for the submit button. */
  submitLabel?: string
  /** Renders the submit button beside the input. */
  showSubmitButton?: boolean
  /** Renders an icon-only submit button with `aria-label={submitLabel}`. */
  submitIconOnly?: boolean
  /** Displays a spinner in the submit button and sets `aria-busy`. */
  loading?: boolean
  /** Disables the search input and action buttons. */
  disabled?: boolean
  /** Optional polite status message announced to screen readers (e.g. result count). */
  statusMessage?: string
  name?: string
  id?: string
  autoComplete?: string
  className?: string
  inputClassName?: string
}

/**
 * Accessible search landmark form with labeled search input, zero-CLS clear button
 * that restores focus to the input, and optional submit action.
 */
export function SearchBar({
  label = 'Search',
  hideLabel = true,
  value,
  defaultValue = '',
  onChange,
  onSearch,
  onClear,
  placeholder = 'Search...',
  clearLabel = 'Clear search',
  submitLabel = 'Search',
  showSubmitButton = true,
  submitIconOnly = false,
  loading = false,
  disabled = false,
  statusMessage,
  variant = 'default',
  size = 'md',
  name,
  id,
  autoComplete = 'off',
  className,
  inputClassName,
}: SearchBarProps) {
  const [internalValue, setInternalValue] = useState(defaultValue)
  const generatedId = useId()
  const inputId = id ?? generatedId
  const inputRef = useRef<HTMLInputElement>(null)

  const isControlled = value !== undefined
  const currentValue = isControlled ? value : internalValue

  const updateValue = (next: string) => {
    if (!isControlled) {
      setInternalValue(next)
    }
    onChange?.(next)
  }

  const handleClear = () => {
    updateValue('')
    onClear?.()
    inputRef.current?.focus()
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (disabled || loading) return
    onSearch?.(currentValue)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape' && currentValue.length > 0 && !disabled) {
      event.preventDefault()
      handleClear()
    }
  }

  return (
    <form
      role="search"
      aria-label={label}
      onSubmit={handleSubmit}
      className={cn('flex w-full flex-col gap-1.5', className)}
    >
      {!hideLabel ? (
        <label htmlFor={inputId} className="text-sm font-medium text-am-foreground">
          {label}
        </label>
      ) : (
        <label htmlFor={inputId} className="sr-only">
          {label}
        </label>
      )}

      <div className="flex w-full items-center gap-2">
        <div className="relative min-w-0 flex-1">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-am-muted"
          >
            <SearchIcon className={size === 'sm' ? 'size-4' : 'size-4'} />
          </span>

          <input
            ref={inputRef}
            id={inputId}
            name={name}
            type="search"
            value={currentValue}
            onChange={(event) => updateValue(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            disabled={disabled}
            autoComplete={autoComplete}
            className={cn(searchInputVariants({ variant, size }), inputClassName)}
          />

          {currentValue.length > 0 && !disabled ? (
            <button
              type="button"
              aria-label={clearLabel}
              onClick={handleClear}
              className="absolute top-1/2 right-1.5 inline-flex min-h-7 min-w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-am-sm text-am-muted transition-colors hover:bg-am-surface-muted hover:text-am-foreground focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-am-focus"
            >
              <CloseIcon aria-hidden="true" className="size-3.5" />
            </button>
          ) : null}
        </div>

        {showSubmitButton ? (
          <button
            type="submit"
            disabled={disabled || loading}
            aria-busy={loading || undefined}
            aria-label={submitIconOnly ? submitLabel : undefined}
            className={cn(submitButtonVariants({ size }), submitIconOnly && 'min-w-10 px-2.5')}
          >
            {loading ? (
              <LoaderIcon aria-hidden="true" className="size-4 motion-safe:animate-spin" />
            ) : submitIconOnly ? (
              <SearchIcon aria-hidden="true" className="size-4" />
            ) : null}
            {!submitIconOnly ? <span>{submitLabel}</span> : null}
          </button>
        ) : null}
      </div>

      <VisuallyHidden role="status" aria-live="polite" aria-atomic="true">
        {statusMessage ?? ''}
      </VisuallyHidden>
    </form>
  )
}
