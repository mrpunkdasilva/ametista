import { cva, type VariantProps } from 'class-variance-authority'
import { useEffect, useId, useRef, useState, type FocusEvent, type KeyboardEvent } from 'react'
import { useControllableState } from '../../hooks'
import { cn } from '../../lib/cn'
import { VisuallyHidden } from '../../primitives'
import { CheckIcon, CloseIcon, EditIcon } from '../icon'

const displayTriggerVariants = cva(
  'group inline-flex w-full max-w-full cursor-pointer items-center justify-between gap-2 rounded-am-md border border-transparent text-left text-am-foreground transition-colors hover:border-am-border hover:bg-am-surface-muted/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-am-focus disabled:cursor-not-allowed disabled:opacity-55',
  {
    variants: {
      size: {
        sm: 'min-h-8 px-2.5 py-1 text-xs',
        md: 'min-h-[var(--am-control-height)] px-3 py-1.5 text-sm',
        lg: 'min-h-12 px-3.5 py-2 text-base font-medium',
      },
    },
    defaultVariants: {
      size: 'md',
    },
  },
)

const editFieldVariants = cva(
  'w-full min-w-0 flex-1 rounded-am-md border border-am-border bg-am-surface text-am-foreground shadow-am-sm transition-colors focus-visible:border-am-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-am-focus aria-[invalid=true]:border-am-danger',
  {
    variants: {
      size: {
        sm: 'min-h-8 px-2.5 py-1 text-xs',
        md: 'min-h-[var(--am-control-height)] px-3 py-1.5 text-sm',
        lg: 'min-h-12 px-3.5 py-2 text-base font-medium',
      },
    },
    defaultVariants: {
      size: 'md',
    },
  },
)

export interface EditableTextProps extends VariantProps<typeof displayTriggerVariants> {
  /** Accessible field label used for the edit input and display trigger description. */
  label?: string
  /** Controlled text value. */
  value?: string
  /** Initial text value when uncontrolled. */
  defaultValue?: string
  /** Placeholder shown when the value is empty. */
  placeholder?: string
  /** Callback fired when edits are saved with the committed value. */
  onSave?: (value: string) => void
  /** Callback fired whenever the committed value changes. */
  onChange?: (value: string) => void
  /** Callback fired when editing is cancelled. */
  onCancel?: () => void
  /** Optional synchronous validator returning an error message string when invalid. */
  validate?: (value: string) => string | undefined
  /** Prevents empty or whitespace-only values from being saved. */
  required?: boolean
  /** Trims leading and trailing whitespace before validating and saving. */
  trimOnSave?: boolean
  /** Renders a multi-line textarea instead of a single-line input while editing. */
  multiline?: boolean
  /** Number of visible rows when `multiline` is true. */
  rows?: number
  /** Disables entering edit mode. */
  disabled?: boolean
  /** Saves automatically when focus leaves the editable container. */
  submitOnBlur?: boolean
  /** Accessible label for the Save action button. */
  saveLabel?: string
  /** Accessible label for the Cancel action button. */
  cancelLabel?: string
  /** Additional CSS classes for the outer wrapper. */
  className?: string
}

/**
 * Inline click/Enter-to-edit text field with explicit Save and Cancel controls.
 * Preserves focus continuity on save/cancel and aligns trigger/input sizing to minimize layout shift.
 */
export function EditableText({
  label = 'Editable text',
  value,
  defaultValue = '',
  placeholder = 'Click to edit',
  onSave,
  onChange,
  onCancel,
  validate,
  required = false,
  trimOnSave = true,
  multiline = false,
  rows = 3,
  disabled = false,
  submitOnBlur = false,
  saveLabel = 'Save',
  cancelLabel = 'Cancel',
  size = 'md',
  className,
}: EditableTextProps) {
  const [currentValue, setCurrentValue] = useControllableState<string>({
    value,
    defaultValue,
    onChange,
  })

  const [isEditing, setIsEditing] = useState(false)
  const [draft, setDraft] = useState(currentValue)
  const [validationError, setValidationError] = useState<string | undefined>(undefined)
  const [statusAnnouncement, setStatusAnnouncement] = useState('')

  const containerRef = useRef<HTMLDivElement | null>(null)
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const textareaRef = useRef<HTMLTextAreaElement | null>(null)
  const errorId = useId()

  useEffect(() => {
    if (!isEditing) return
    const target = multiline ? textareaRef.current : inputRef.current
    if (!target) return
    target.focus()
    target.select()
  }, [isEditing, multiline])

  const enterEditMode = () => {
    if (disabled) return
    setDraft(currentValue)
    setValidationError(undefined)
    setStatusAnnouncement('')
    setIsEditing(true)
  }

  const restoreTriggerFocus = () => {
    queueMicrotask(() => {
      triggerRef.current?.focus()
    })
  }

  const handleSave = () => {
    const nextValue = trimOnSave ? draft.trim() : draft

    if (required && nextValue.trim().length === 0) {
      setValidationError('This field cannot be empty.')
      const target = multiline ? textareaRef.current : inputRef.current
      target?.focus()
      return
    }

    const customError = validate?.(nextValue)
    if (customError) {
      setValidationError(customError)
      const target = multiline ? textareaRef.current : inputRef.current
      target?.focus()
      return
    }

    setValidationError(undefined)
    setCurrentValue(nextValue)
    onSave?.(nextValue)
    setIsEditing(false)
    setStatusAnnouncement('Changes saved.')
    restoreTriggerFocus()
  }

  const handleCancel = () => {
    setDraft(currentValue)
    setValidationError(undefined)
    setIsEditing(false)
    onCancel?.()
    setStatusAnnouncement('Editing cancelled.')
    restoreTriggerFocus()
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      handleCancel()
      return
    }

    if (event.key === 'Enter') {
      if (multiline && !event.metaKey && !event.ctrlKey) {
        return
      }
      event.preventDefault()
      handleSave()
    }
  }

  const handleContainerBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!submitOnBlur || !isEditing) return
    const nextTarget = event.relatedTarget as Node | null
    if (nextTarget && containerRef.current?.contains(nextTarget)) return
    handleSave()
  }

  const hasText = currentValue.length > 0
  const visibleText = hasText ? currentValue : placeholder
  const resolvedSize = size ?? 'md'

  return (
    <div ref={containerRef} onBlur={handleContainerBlur} className={cn('w-full', className)}>
      {isEditing ? (
        <div className="flex flex-col gap-1.5">
          <div className={cn('flex gap-1.5', multiline ? 'items-start' : 'items-center')}>
            {multiline ? (
              <textarea
                ref={textareaRef}
                rows={rows}
                value={draft}
                aria-label={label}
                aria-invalid={Boolean(validationError) || undefined}
                aria-describedby={validationError ? errorId : undefined}
                onChange={(event) => {
                  setDraft(event.target.value)
                  if (validationError) setValidationError(undefined)
                }}
                onKeyDown={handleKeyDown}
                className={cn(editFieldVariants({ size: resolvedSize }), 'resize-y')}
              />
            ) : (
              <input
                ref={inputRef}
                type="text"
                value={draft}
                aria-label={label}
                aria-invalid={Boolean(validationError) || undefined}
                aria-describedby={validationError ? errorId : undefined}
                onChange={(event) => {
                  setDraft(event.target.value)
                  if (validationError) setValidationError(undefined)
                }}
                onKeyDown={handleKeyDown}
                className={editFieldVariants({ size: resolvedSize })}
              />
            )}

            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                aria-label={saveLabel}
                onClick={handleSave}
                className="inline-flex size-8 cursor-pointer items-center justify-center rounded-am-md bg-am-primary text-am-primary-fg transition-colors hover:bg-am-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-am-focus"
              >
                <CheckIcon aria-hidden="true" className="size-4" />
              </button>
              <button
                type="button"
                aria-label={cancelLabel}
                onClick={handleCancel}
                className="inline-flex size-8 cursor-pointer items-center justify-center rounded-am-md border border-am-border bg-am-surface text-am-foreground transition-colors hover:bg-am-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-am-focus"
              >
                <CloseIcon aria-hidden="true" className="size-4" />
              </button>
            </div>
          </div>

          {validationError ? (
            <p id={errorId} role="alert" className="text-xs font-medium text-am-danger">
              {validationError}
            </p>
          ) : null}
        </div>
      ) : (
        <button
          ref={triggerRef}
          type="button"
          disabled={disabled}
          aria-label={`${visibleText} — Edit ${label}`}
          onClick={enterEditMode}
          className={displayTriggerVariants({ size: resolvedSize })}
        >
          <span
            className={cn(
              'min-w-0 flex-1 break-words',
              !hasText && 'text-am-muted italic',
              multiline && 'whitespace-pre-wrap',
            )}
          >
            {visibleText}
          </span>
          <EditIcon
            aria-hidden="true"
            className="size-4 shrink-0 text-am-muted opacity-60 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
          />
        </button>
      )}

      <VisuallyHidden role="status" aria-live="polite" aria-atomic="true">
        {statusAnnouncement}
      </VisuallyHidden>
    </div>
  )
}
