import { CloseIcon } from '../icon'
import { useRef, useState, type KeyboardEvent } from 'react'
import { cn } from '../../lib/cn'
import { Field } from '../field/field'

export interface TagInputProps {
  /** Visible label for the tag input field. */
  label: string
  /** Visually hides the label while keeping it accessible to screen readers. */
  hideLabel?: boolean
  /** Controlled list of tags. */
  tags?: readonly string[]
  /** Initial tags when uncontrolled. */
  defaultTags?: readonly string[]
  /** Callback fired when tags are added or removed. */
  onChange?: (tags: string[]) => void
  /** Placeholder shown when the input is empty. */
  placeholder?: string
  /** Maximum number of tags allowed. */
  maxTags?: number
  /** Helper text displayed below the field. */
  hint?: string
  /** Validation error message displayed below the field. */
  error?: string
  /** Marks the field as required. */
  required?: boolean
  /** Disables adding or removing tags. */
  disabled?: boolean
  id?: string
  className?: string
}

export function TagInput({
  label,
  hideLabel,
  tags,
  defaultTags = [],
  onChange,
  placeholder = 'Adicionar tag...',
  maxTags,
  hint,
  error,
  required,
  disabled = false,
  id,
  className,
}: TagInputProps) {
  const [uncontrolledTags, setUncontrolledTags] = useState<string[]>([...defaultTags])
  const [inputValue, setInputValue] = useState('')
  const inputRef = useRef<HTMLInputElement | null>(null)

  const isControlled = tags !== undefined
  const currentTags = isControlled ? tags : uncontrolledTags
  const isAtLimit = maxTags !== undefined && currentTags.length >= maxTags

  const updateTags = (nextTags: string[]) => {
    if (!isControlled) {
      setUncontrolledTags(nextTags)
    }
    onChange?.(nextTags)
  }

  const addTag = (raw: string) => {
    const trimmed = raw.trim()
    if (!trimmed) return
    if (isAtLimit) return
    if (currentTags.includes(trimmed)) {
      setInputValue('')
      return
    }
    updateTags([...currentTags, trimmed])
    setInputValue('')
  }

  const removeTag = (indexToRemove: number) => {
    if (disabled) return
    updateTags(currentTags.filter((_, index) => index !== indexToRemove))
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault()
      addTag(inputValue)
    } else if (event.key === 'Backspace' && inputValue === '' && currentTags.length > 0) {
      event.preventDefault()
      removeTag(currentTags.length - 1)
    }
  }

  return (
    <Field
      label={label}
      hideLabel={hideLabel}
      hint={hint}
      error={error}
      required={required}
      id={id}
      className={className}
    >
      {({ id: inputId, describedBy, invalid, required: isRequired }) => (
        <div
          className={cn(
            'flex min-h-[var(--am-control-height)] w-full flex-wrap items-center gap-1.5 rounded-am-md border bg-am-surface px-2.5 py-1.5 text-sm shadow-am-sm transition-colors',
            'focus-within:border-am-primary focus-within:ring-2 focus-within:ring-am-primary/20',
            disabled
              ? 'cursor-not-allowed bg-am-surface-muted/60 opacity-60'
              : 'cursor-text hover:border-am-muted',
            invalid
              ? 'border-am-danger focus-within:border-am-danger focus-within:ring-am-danger/20'
              : 'border-am-border',
          )}
        >
          {currentTags.map((tag, index) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1 rounded-am-full border border-am-border bg-am-secondary px-2.5 py-0.5 text-xs font-medium text-am-secondary-fg"
            >
              <span>{tag}</span>
              <button
                type="button"
                disabled={disabled}
                aria-label={`Remover tag ${tag}`}
                onClick={(event) => {
                  event.stopPropagation()
                  removeTag(index)
                }}
                className="inline-flex size-4 items-center justify-center rounded-am-full text-am-muted transition-colors hover:bg-am-surface-muted hover:text-am-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-am-focus disabled:pointer-events-none"
              >
                <CloseIcon aria-hidden="true" className="size-3" />
              </button>
            </span>
          ))}
          <input
            ref={inputRef}
            id={inputId}
            type="text"
            value={inputValue}
            disabled={disabled || isAtLimit}
            required={isRequired && currentTags.length === 0}
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            placeholder={isAtLimit ? '' : placeholder}
            onChange={(event) => setInputValue(event.target.value)}
            onKeyDown={handleKeyDown}
            className="min-w-[8rem] flex-1 bg-transparent py-0.5 text-sm text-am-foreground placeholder:text-am-muted focus:outline-none disabled:cursor-not-allowed"
          />
        </div>
      )}
    </Field>
  )
}
