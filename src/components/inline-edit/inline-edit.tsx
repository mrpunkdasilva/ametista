import { cva, type VariantProps } from 'class-variance-authority'
import { useId, useRef, useState, type FocusEvent, type FormEvent, type KeyboardEvent } from 'react'
import { AlertCircleIcon, CheckIcon, CloseIcon, EditIcon } from '../icon'
import { useControllableState } from '../../hooks'
import { cn } from '../../lib/cn'
import { VisuallyHidden } from '../../primitives'

const inlineEditTriggerVariants = cva(
  'group inline-flex w-full cursor-pointer items-center justify-between gap-2 rounded-am-md border border-transparent text-left text-am-foreground transition-colors hover:border-am-border hover:bg-am-surface-muted/70 focus-visible:border-am-primary disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:border-transparent disabled:hover:bg-transparent',
  {
    variants: {
      size: {
        sm: 'min-h-9 px-2.5 py-1 text-xs',
        md: 'min-h-[var(--am-control-height)] px-3 py-1.5 text-sm',
        lg: 'min-h-12 px-3.5 py-2 text-base',
      },
    },
    defaultVariants: {
      size: 'md',
    },
  },
)

const inlineEditInputVariants = cva(
  'w-full rounded-am-md border border-am-border bg-am-surface text-am-foreground shadow-am-sm transition-colors placeholder:text-am-muted focus-visible:border-am-primary focus-visible:ring-2 focus-visible:ring-am-primary/20 aria-[invalid=true]:border-am-danger aria-[invalid=true]:focus-visible:ring-am-danger/20',
  {
    variants: {
      size: {
        sm: 'min-h-9 px-2.5 py-1 text-xs',
        md: 'min-h-[var(--am-control-height)] px-3 py-1.5 text-sm',
        lg: 'min-h-12 px-3.5 py-2 text-base',
      },
    },
    defaultVariants: {
      size: 'md',
    },
  },
)

export interface InlineEditProps extends VariantProps<typeof inlineEditTriggerVariants> {
  /** Accessible field label describing the editable value. */
  label: string
  /** Whether to display the field label visibly above the control. */
  showLabel?: boolean
  /** Controlled field value. */
  value?: string
  /** Initial uncontrolled value. */
  defaultValue?: string
  /** Placeholder text displayed when the value is empty. */
  placeholder?: string
  /** Synchronous validator returning an error message string, or null/undefined when valid. */
  validate?: (value: string) => string | null | undefined
  /** External validation error message override. */
  error?: string
  /** Optional helper hint rendered while editing. */
  hint?: string
  /** Requires a non-empty value when saving. */
  required?: boolean
  /** Renders a `<textarea>` instead of `<input>` in edit mode. */
  multiline?: boolean
  /** Disables entering edit mode. */
  disabled?: boolean
  /** Automatically attempts to save when focus leaves the editor container. */
  saveOnBlur?: boolean
  /** Accessible label for the save button. */
  saveLabel?: string
  /** Accessible label for the cancel button. */
  cancelLabel?: string
  /** Callback invoked when a valid value is saved. */
  onSave?: (value: string) => void
  /** Callback invoked when editing is cancelled. */
  onCancel?: () => void
  /** Callback invoked on every draft input change while editing. */
  onChange?: (value: string) => void
  /** Optional custom ID for the underlying input element. */
  id?: string
  className?: string
}

/**
 * Accessible inline edit control supporting click/keyboard activation,
 * Escape-to-cancel with focus restoration, synchronous validation, and live announcements.
 */
export function InlineEdit({
  label,
  showLabel = false,
  value,
  defaultValue = '',
  placeholder = 'Click to edit',
  validate,
  error: externalError,
  hint,
  required = false,
  multiline = false,
  disabled = false,
  saveOnBlur = false,
  size = 'md',
  saveLabel = 'Save',
  cancelLabel = 'Cancel',
  onSave,
  onCancel,
  onChange,
  id,
  className,
}: InlineEditProps) {
  const [committedValue, setCommittedValue] = useControllableState<string>({
    value,
    defaultValue,
    onChange: onSave,
  })
  const [isEditing, setIsEditing] = useState(false)
  const [draft, setDraft] = useState(committedValue)
  const [validationError, setValidationError] = useState<string | null>(null)
  const [announcement, setAnnouncement] = useState('')

  const generatedId = useId()
  const inputId = id ?? generatedId
  const labelId = `${inputId}-label`
  const hintId = `${inputId}-hint`
  const errorId = `${inputId}-error`

  const triggerRef = useRef<HTMLButtonElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const activeError = externalError ?? validationError
  const describedBy =
    [hint && isEditing ? hintId : null, activeError ? errorId : null].filter(Boolean).join(' ') ||
    undefined

  const runValidation = (candidate: string): string | null => {
    if (required && candidate.trim().length === 0) {
      return 'This field is required.'
    }
    if (validate) {
      return validate(candidate) ?? null
    }
    return null
  }

  const focusTrigger = () => {
    queueMicrotask(() => {
      triggerRef.current?.focus()
    })
  }

  const focusEditor = () => {
    queueMicrotask(() => {
      const el = multiline ? textareaRef.current : inputRef.current
      el?.focus()
      el?.select()
    })
  }

  const enterEditMode = () => {
    if (disabled) return
    setDraft(committedValue)
    setValidationError(null)
    setAnnouncement('')
    setIsEditing(true)
    focusEditor()
  }

  const commitEdit = () => {
    const nextError = runValidation(draft)
    if (nextError) {
      setValidationError(nextError)
      focusEditor()
      return
    }

    setValidationError(null)
    setCommittedValue(draft)
    setIsEditing(false)
    setAnnouncement('Changes saved.')
    focusTrigger()
  }

  const cancelEdit = () => {
    setDraft(committedValue)
    setValidationError(null)
    setIsEditing(false)
    setAnnouncement('Edit cancelled.')
    onCancel?.()
    focusTrigger()
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    commitEdit()
  }

  const handleDraftChange = (nextDraft: string) => {
    setDraft(nextDraft)
    onChange?.(nextDraft)
    if (validationError) {
      setValidationError(runValidation(nextDraft))
    }
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      cancelEdit()
    } else if (multiline && event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
      event.preventDefault()
      commitEdit()
    }
  }

  const handleBlur = (event: FocusEvent<HTMLFormElement>) => {
    if (!saveOnBlur) return
    const nextTarget = event.relatedTarget as Node | null
    if (nextTarget && event.currentTarget.contains(nextTarget)) return
    commitEdit()
  }

  const hasValue = committedValue.trim().length > 0
  const displayValue = hasValue ? committedValue : placeholder

  return (
    <div className={cn('flex w-full flex-col gap-1.5', className)}>
      {showLabel ? (
        <label
          id={labelId}
          htmlFor={isEditing ? inputId : undefined}
          className="text-xs font-semibold text-am-foreground"
        >
          {label}
          {required ? (
            <span aria-hidden="true" className="ml-0.5 text-am-danger">
              *
            </span>
          ) : null}
        </label>
      ) : null}

      {isEditing ? (
        <form
          onSubmit={handleSubmit}
          onBlur={handleBlur}
          noValidate
          className="flex flex-col gap-1.5"
        >
          {!showLabel ? (
            <label htmlFor={inputId} className="sr-only">
              {label}
            </label>
          ) : null}

          <div className={cn('flex gap-1.5', multiline ? 'items-start' : 'items-center')}>
            {multiline ? (
              <textarea
                ref={textareaRef}
                id={inputId}
                rows={3}
                value={draft}
                placeholder={placeholder}
                required={required}
                aria-invalid={Boolean(activeError) || undefined}
                aria-required={required || undefined}
                aria-describedby={describedBy}
                onChange={(event) => handleDraftChange(event.target.value)}
                onKeyDown={handleKeyDown}
                className={cn(inlineEditInputVariants({ size }), 'resize-y py-2')}
              />
            ) : (
              <input
                ref={inputRef}
                id={inputId}
                type="text"
                value={draft}
                placeholder={placeholder}
                required={required}
                aria-invalid={Boolean(activeError) || undefined}
                aria-required={required || undefined}
                aria-describedby={describedBy}
                onChange={(event) => handleDraftChange(event.target.value)}
                onKeyDown={handleKeyDown}
                className={inlineEditInputVariants({ size })}
              />
            )}

            <div className="flex shrink-0 items-center gap-1">
              <button
                type="submit"
                aria-label={saveLabel}
                title={saveLabel}
                className="inline-flex size-9 cursor-pointer items-center justify-center rounded-am-md bg-am-primary text-am-primary-fg transition-colors hover:bg-am-primary-hover"
              >
                <CheckIcon aria-hidden="true" className="size-4" />
              </button>
              <button
                type="button"
                aria-label={cancelLabel}
                title={cancelLabel}
                onClick={cancelEdit}
                className="inline-flex size-9 cursor-pointer items-center justify-center rounded-am-md border border-am-border bg-am-surface text-am-foreground transition-colors hover:bg-am-surface-muted"
              >
                <CloseIcon aria-hidden="true" className="size-4" />
              </button>
            </div>
          </div>

          {hint ? (
            <p id={hintId} className="m-0 text-xs text-am-muted">
              {hint}
            </p>
          ) : null}
        </form>
      ) : (
        <button
          ref={triggerRef}
          type="button"
          disabled={disabled}
          onClick={enterEditMode}
          aria-describedby={!isEditing && activeError ? errorId : undefined}
          className={inlineEditTriggerVariants({ size })}
        >
          <span className={cn('min-w-0 flex-1 break-words', !hasValue && 'italic text-am-muted')}>
            {displayValue}
          </span>
          <VisuallyHidden>{`, edit ${label}`}</VisuallyHidden>
          {!disabled ? (
            <EditIcon
              aria-hidden="true"
              className="size-4 shrink-0 text-am-muted transition-colors group-hover:text-am-foreground"
            />
          ) : null}
        </button>
      )}

      {activeError ? (
        <p
          id={errorId}
          role="alert"
          className="m-0 flex items-center gap-1.5 text-xs font-medium text-am-danger"
        >
          <AlertCircleIcon aria-hidden="true" className="size-3.5 shrink-0" />
          <span>{activeError}</span>
        </p>
      ) : null}

      <VisuallyHidden role="status" aria-live="polite" aria-atomic="true">
        {announcement}
      </VisuallyHidden>
    </div>
  )
}
