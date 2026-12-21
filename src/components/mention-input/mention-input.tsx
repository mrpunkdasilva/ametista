import {
  useId,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
  type SyntheticEvent,
} from 'react'
import { useControllableState, useDismiss } from '../../hooks'
import { cn } from '../../lib/cn'
import { VisuallyHidden } from '../../primitives'
import { Field } from '../field/field'
import { UserIcon } from '../icon'
import { inputVariants } from '../input/input'

export interface MentionOption {
  /** Unique identifier for the mentionable item. */
  id: string
  /** Display name shown in the suggestion list. */
  label: string
  /** Handle inserted after the trigger character (without the trigger). */
  handle: string
  /** Optional secondary text such as role or team. */
  subtitle?: string
  /** Optional avatar image URL. */
  avatarSrc?: string
  /** Disables selecting this option. */
  disabled?: boolean
}

export interface MentionInputProps {
  /** Visible field label. */
  label: string
  /** Visually hides the label while keeping it accessible to screen readers. */
  hideLabel?: boolean
  /** Helper text rendered below the input. */
  hint?: string
  /** Validation error message rendered below the input. */
  error?: string
  /** Marks the field as required. */
  required?: boolean
  /** Disables editing and suggestion popups. */
  disabled?: boolean
  /** Custom element id. */
  id?: string
  /** Form field name. */
  name?: string
  /** Input placeholder text. */
  placeholder?: string
  /** Controlled text value. */
  value?: string
  /** Initial text value when uncontrolled. */
  defaultValue?: string
  /** Callback fired whenever the text value changes. */
  onValueChange?: (value: string) => void
  /** Callback fired when a mention suggestion is selected. */
  onMentionSelect?: (option: MentionOption, nextValue: string) => void
  /** Available mention suggestions. */
  options: readonly MentionOption[]
  /** Trigger prefix character or string (defaults to `@`). */
  trigger?: string
  /** Renders a `<textarea>` instead of a single-line `<input>`. */
  multiline?: boolean
  /** Number of visible rows when `multiline` is true. */
  rows?: number
  /** Message displayed when no suggestions match the current query. */
  emptyMessage?: string
  /** Maximum number of suggestions displayed in the popup. */
  maxSuggestions?: number
  /** Additional class names for the outer container. */
  className?: string
  /** Additional class names for the input or textarea element. */
  inputClassName?: string
}

interface TriggerMatch {
  index: number
  query: string
}

function findMentionTrigger(
  value: string,
  cursorPos: number,
  trigger: string,
): TriggerMatch | null {
  if (!trigger || cursorPos < trigger.length) return null
  const beforeCursor = value.slice(0, cursorPos)
  let searchFrom = beforeCursor.length

  while (searchFrom >= trigger.length) {
    const idx = beforeCursor.lastIndexOf(trigger, searchFrom - 1)
    if (idx === -1) return null

    const query = beforeCursor.slice(idx + trigger.length)
    if (/\s/.test(query)) {
      return null
    }

    const charBefore = idx === 0 ? '' : beforeCursor[idx - 1]
    if (idx === 0 || /\s/.test(charBefore)) {
      return { index: idx, query }
    }

    searchFrom = idx
  }

  return null
}

function findFirstEnabledIndex(options: readonly MentionOption[]): number {
  return options.findIndex((option) => !option.disabled)
}

function findLastEnabledIndex(options: readonly MentionOption[]): number {
  for (let i = options.length - 1; i >= 0; i -= 1) {
    if (!options[i]?.disabled) return i
  }
  return -1
}

function findNextEnabledIndex(
  options: readonly MentionOption[],
  currentIndex: number,
  direction: 1 | -1,
): number {
  if (options.length === 0) return -1
  const total = options.length
  const start = currentIndex < 0 ? (direction === 1 ? -1 : 0) : currentIndex
  for (let step = 1; step <= total; step += 1) {
    const nextIndex = (start + direction * step + total) % total
    if (!options[nextIndex]?.disabled) {
      return nextIndex
    }
  }
  return -1
}

/**
 * Text input (single-line or multiline) with an accessible `@mention` trigger
 * and keyboard-navigable suggestion listbox.
 */
export function MentionInput({
  label,
  hideLabel,
  hint,
  error,
  required,
  disabled = false,
  id,
  name,
  placeholder = 'Type @ to mention someone...',
  value,
  defaultValue = '',
  onValueChange,
  onMentionSelect,
  options,
  trigger = '@',
  multiline = false,
  rows = 3,
  emptyMessage = 'No matching suggestions.',
  maxSuggestions = 6,
  className,
  inputClassName,
}: MentionInputProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const listboxId = useId()

  const [currentValue, setCurrentValue] = useControllableState<string>({
    value,
    defaultValue,
    onChange: onValueChange,
  })

  const [cursorPos, setCursorPos] = useState<number>(currentValue.length)
  const [dismissedAt, setDismissedAt] = useState<number | null>(null)
  const [activeIndex, setActiveIndex] = useState<number>(0)
  const [announcement, setAnnouncement] = useState<string>('')

  const activeMatch = useMemo(() => {
    if (disabled) return null
    return findMentionTrigger(currentValue, cursorPos, trigger)
  }, [currentValue, cursorPos, disabled, trigger])

  const isOpen = activeMatch !== null && dismissedAt !== activeMatch.index

  const filteredOptions = useMemo(() => {
    if (!activeMatch) return []
    const normalized = activeMatch.query.trim().toLowerCase()
    const matches = normalized
      ? options.filter(
          (option) =>
            option.label.toLowerCase().includes(normalized) ||
            option.handle.toLowerCase().includes(normalized) ||
            (option.subtitle ? option.subtitle.toLowerCase().includes(normalized) : false),
        )
      : options
    return matches.slice(0, Math.max(1, maxSuggestions))
  }, [activeMatch, maxSuggestions, options])

  useDismiss(containerRef, {
    enabled: isOpen,
    onDismiss: () => {
      if (activeMatch) {
        setDismissedAt(activeMatch.index)
      }
    },
  })

  const getFieldElement = () => (multiline ? textareaRef.current : inputRef.current)

  const syncCursorAndOpen = (nextVal: string, nextCursor: number) => {
    setCursorPos(nextCursor)
    const match = findMentionTrigger(nextVal, nextCursor, trigger)
    if (match) {
      setDismissedAt(null)
      const normalized = match.query.trim().toLowerCase()
      const nextFiltered = (
        normalized
          ? options.filter(
              (option) =>
                option.label.toLowerCase().includes(normalized) ||
                option.handle.toLowerCase().includes(normalized) ||
                (option.subtitle ? option.subtitle.toLowerCase().includes(normalized) : false),
            )
          : options
      ).slice(0, Math.max(1, maxSuggestions))
      setActiveIndex(findFirstEnabledIndex(nextFiltered))
    } else {
      setDismissedAt(null)
    }
  }

  const handleChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const nextVal = event.target.value
    const nextCursor = event.target.selectionStart ?? nextVal.length
    setCurrentValue(nextVal)
    syncCursorAndOpen(nextVal, nextCursor)
  }

  const handleSelectionUpdate = (event: SyntheticEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const target = event.currentTarget
    const nextCursor = target.selectionStart ?? currentValue.length
    setCursorPos(nextCursor)
  }

  const selectOption = (option: MentionOption) => {
    if (option.disabled || disabled || !activeMatch) return

    const before = currentValue.slice(0, activeMatch.index)
    const after = currentValue.slice(cursorPos)
    const needsSpace = after.length === 0 || !/^\s/.test(after)
    const inserted = `${trigger}${option.handle}${needsSpace ? ' ' : ''}`
    const nextValue = `${before}${inserted}${after}`
    const nextCaret = before.length + inserted.length

    setCurrentValue(nextValue)
    setCursorPos(nextCaret)
    setDismissedAt(null)
    setAnnouncement(`Mentioned ${option.label}`)
    onMentionSelect?.(option, nextValue)

    queueMicrotask(() => {
      const el = getFieldElement()
      if (el) {
        el.focus()
        el.setSelectionRange(nextCaret, nextCaret)
      }
    })
  }

  const safeActiveIndex =
    activeIndex >= 0 &&
    activeIndex < filteredOptions.length &&
    !filteredOptions[activeIndex]?.disabled
      ? activeIndex
      : findFirstEnabledIndex(filteredOptions)

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (disabled || !isOpen) return

    switch (event.key) {
      case 'ArrowDown': {
        if (filteredOptions.length === 0) return
        event.preventDefault()
        setActiveIndex(findNextEnabledIndex(filteredOptions, safeActiveIndex, 1))
        break
      }
      case 'ArrowUp': {
        if (filteredOptions.length === 0) return
        event.preventDefault()
        setActiveIndex(findNextEnabledIndex(filteredOptions, safeActiveIndex, -1))
        break
      }
      case 'Home': {
        if (filteredOptions.length === 0) return
        event.preventDefault()
        setActiveIndex(findFirstEnabledIndex(filteredOptions))
        break
      }
      case 'End': {
        if (filteredOptions.length === 0) return
        event.preventDefault()
        setActiveIndex(findLastEnabledIndex(filteredOptions))
        break
      }
      case 'Enter': {
        if (safeActiveIndex >= 0) {
          const option = filteredOptions[safeActiveIndex]
          if (option && !option.disabled) {
            event.preventDefault()
            selectOption(option)
          }
        }
        break
      }
      case 'Escape': {
        event.preventDefault()
        if (activeMatch) {
          setDismissedAt(activeMatch.index)
        }
        break
      }
      default:
        break
    }
  }

  const activeOption =
    isOpen && safeActiveIndex >= 0 && safeActiveIndex < filteredOptions.length
      ? filteredOptions[safeActiveIndex]
      : undefined
  const activeDescendantId = activeOption ? `${listboxId}-option-${safeActiveIndex}` : undefined
  const hasSuggestions = isOpen && filteredOptions.length > 0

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
      {({ id: fieldId, describedBy, invalid, required: isRequired }) => (
        <div ref={containerRef} className="relative w-full">
          {multiline ? (
            <textarea
              ref={textareaRef}
              id={fieldId}
              name={name}
              rows={rows}
              value={currentValue}
              disabled={disabled}
              required={isRequired}
              placeholder={placeholder}
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={isOpen}
              aria-controls={hasSuggestions ? listboxId : undefined}
              aria-activedescendant={hasSuggestions ? activeDescendantId : undefined}
              aria-invalid={invalid || undefined}
              aria-describedby={describedBy}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              onClick={handleSelectionUpdate}
              className={cn(
                'min-h-24 w-full resize-y rounded-am-md border border-am-border bg-am-surface px-3.5 py-2.5 text-sm leading-relaxed text-am-foreground placeholder:text-am-muted shadow-am-sm transition-colors hover:border-am-muted focus-visible:border-am-primary focus-visible:ring-2 focus-visible:ring-am-primary/20 disabled:cursor-not-allowed disabled:bg-am-surface-muted/60 disabled:opacity-60 aria-[invalid=true]:border-am-danger',
                inputClassName,
              )}
            />
          ) : (
            <input
              ref={inputRef}
              id={fieldId}
              name={name}
              type="text"
              value={currentValue}
              disabled={disabled}
              required={isRequired}
              placeholder={placeholder}
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={isOpen}
              aria-controls={hasSuggestions ? listboxId : undefined}
              aria-activedescendant={hasSuggestions ? activeDescendantId : undefined}
              aria-invalid={invalid || undefined}
              aria-describedby={describedBy}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              onClick={handleSelectionUpdate}
              className={cn(inputVariants(), inputClassName)}
            />
          )}

          {isOpen ? (
            <div className="absolute top-full left-0 z-50 mt-1 w-full overflow-hidden rounded-am-md border border-am-border bg-am-surface shadow-am-md">
              {filteredOptions.length > 0 ? (
                <ul
                  id={listboxId}
                  role="listbox"
                  aria-label={`${label} suggestions`}
                  className="m-0 max-h-60 list-none overflow-y-auto p-1"
                >
                  {filteredOptions.map((option, index) => {
                    const isActive = index === safeActiveIndex
                    const optionId = `${listboxId}-option-${index}`

                    return (
                      <li
                        key={option.id}
                        id={optionId}
                        role="option"
                        aria-selected={isActive}
                        aria-disabled={option.disabled || undefined}
                        onMouseDown={(event) => {
                          event.preventDefault()
                          selectOption(option)
                        }}
                        onMouseEnter={() => {
                          if (!option.disabled) {
                            setActiveIndex(index)
                          }
                        }}
                        className={cn(
                          'flex min-h-10 cursor-pointer items-center justify-between gap-2.5 rounded-am-sm px-2.5 py-2 text-sm transition-colors',
                          isActive && 'bg-am-surface-muted',
                          option.disabled && 'cursor-not-allowed opacity-50',
                        )}
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          {option.avatarSrc ? (
                            <img
                              src={option.avatarSrc}
                              alt=""
                              width={28}
                              height={28}
                              decoding="async"
                              className="size-7 shrink-0 rounded-am-full object-cover"
                            />
                          ) : (
                            <span
                              aria-hidden="true"
                              className="inline-flex size-7 shrink-0 items-center justify-center rounded-am-full bg-am-secondary text-am-secondary-fg"
                            >
                              <UserIcon className="size-4" />
                            </span>
                          )}
                          <div className="flex min-w-0 flex-col">
                            <span className="truncate font-medium text-am-foreground">
                              {option.label}
                            </span>
                            {option.subtitle ? (
                              <span className="truncate text-xs text-am-muted">
                                {option.subtitle}
                              </span>
                            ) : null}
                          </div>
                        </div>
                        <span className="shrink-0 font-mono text-xs text-am-muted">
                          {trigger}
                          {option.handle}
                        </span>
                      </li>
                    )
                  })}
                </ul>
              ) : (
                <div role="status" className="px-3 py-2.5 text-sm text-am-muted">
                  {emptyMessage}
                </div>
              )}
            </div>
          ) : null}

          <VisuallyHidden role="status" aria-live="polite" aria-atomic="true">
            {announcement}
          </VisuallyHidden>
        </div>
      )}
    </Field>
  )
}
