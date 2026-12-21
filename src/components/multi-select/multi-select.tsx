import { useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { useControllableState, useDisclosure, useDismiss } from '../../hooks'
import { cn } from '../../lib/cn'
import { VisuallyHidden } from '../../primitives'
import { Field } from '../field/field'
import { CheckIcon, ChevronDownIcon, CloseIcon, SearchIcon } from '../icon'

export interface MultiSelectOption {
  /** Unique option value. */
  value: string
  /** Display label for the option and tag chip. */
  label: string
  /** Optional secondary description shown in the dropdown list. */
  description?: string
  /** Prevents selecting or deselecting this option. */
  disabled?: boolean
}

export interface MultiSelectProps {
  /** Visible field label. */
  label: string
  /** Visually hides the label while keeping it accessible to screen readers. */
  hideLabel?: boolean
  /** Available selectable options. */
  options: readonly MultiSelectOption[]
  /** Controlled selected option values. */
  value?: readonly string[]
  /** Initial selected values when uncontrolled. */
  defaultValue?: readonly string[]
  /** Callback fired when the selected values array changes. */
  onValueChange?: (values: string[]) => void
  /** Placeholder text shown when no options are selected. */
  placeholder?: string
  /** Enables a filter input inside the dropdown panel. */
  searchable?: boolean
  /** Placeholder and accessible label for the filter input. */
  searchPlaceholder?: string
  /** Message displayed when filtering yields no options. */
  emptyMessage?: string
  /** Maximum number of selectable options. */
  maxSelected?: number
  /** Shows a "Clear all" action when at least one option is selected. */
  clearable?: boolean
  /** Helper text displayed below the control. */
  hint?: string
  /** Validation error message displayed below the control. */
  error?: string
  /** Marks the field as required. */
  required?: boolean
  /** Disables opening the dropdown and removing tags. */
  disabled?: boolean
  /** Custom element id for the trigger button. */
  id?: string
  /** Additional class names for the outer field wrapper. */
  className?: string
}

function findFirstEnabledIndex(
  options: readonly MultiSelectOption[],
  isOptionDisabled: (opt: MultiSelectOption) => boolean,
): number {
  return options.findIndex((option) => !isOptionDisabled(option))
}

function findLastEnabledIndex(
  options: readonly MultiSelectOption[],
  isOptionDisabled: (opt: MultiSelectOption) => boolean,
): number {
  for (let i = options.length - 1; i >= 0; i -= 1) {
    const option = options[i]
    if (option && !isOptionDisabled(option)) return i
  }
  return -1
}

function findNextEnabledIndex(
  options: readonly MultiSelectOption[],
  currentIndex: number,
  direction: 1 | -1,
  isOptionDisabled: (opt: MultiSelectOption) => boolean,
): number {
  if (options.length === 0) return -1
  const total = options.length
  const start = currentIndex < 0 ? (direction === 1 ? -1 : 0) : currentIndex
  for (let step = 1; step <= total; step += 1) {
    const nextIndex = (start + direction * step + total) % total
    const option = options[nextIndex]
    if (option && !isOptionDisabled(option)) {
      return nextIndex
    }
  }
  return -1
}

/**
 * Accessible multi-select dropdown with removable tag chips, optional search filtering,
 * keyboard navigation, and live-region selection announcements.
 */
export function MultiSelect({
  label,
  hideLabel,
  options,
  value,
  defaultValue = [],
  onValueChange,
  placeholder = 'Select options...',
  searchable = true,
  searchPlaceholder = 'Filter options...',
  emptyMessage = 'No options found.',
  maxSelected,
  clearable = true,
  hint,
  error,
  required,
  disabled = false,
  id,
  className,
}: MultiSelectProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const listboxRef = useRef<HTMLUListElement>(null)
  const listboxId = useId()

  const { isOpen, open, close } = useDisclosure({ defaultOpen: false })

  const controlledArray = useMemo(() => (value ? [...value] : undefined), [value])
  const [selectedValues, setSelectedValues] = useControllableState<string[]>({
    value: controlledArray,
    defaultValue: [...defaultValue],
    onChange: onValueChange,
  })

  const [searchQuery, setSearchQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(-1)
  const [announcement, setAnnouncement] = useState('')

  const handleClose = (restoreFocus = false) => {
    close()
    setSearchQuery('')
    setActiveIndex(-1)
    if (restoreFocus) {
      queueMicrotask(() => {
        triggerRef.current?.focus()
      })
    }
  }

  useDismiss(containerRef, {
    enabled: isOpen,
    onDismiss: () => handleClose(false),
  })

  const filteredOptions = useMemo(() => {
    const normalized = searchQuery.trim().toLowerCase()
    if (!normalized) return options
    return options.filter(
      (option) =>
        option.label.toLowerCase().includes(normalized) ||
        (option.description ? option.description.toLowerCase().includes(normalized) : false),
    )
  }, [options, searchQuery])

  const selectedOptions = useMemo(
    () =>
      selectedValues.map((val) => {
        const match = options.find((opt) => opt.value === val)
        return { value: val, label: match?.label ?? val }
      }),
    [options, selectedValues],
  )

  const atLimit = maxSelected !== undefined && selectedValues.length >= maxSelected

  const isOptionDisabled = (option: MultiSelectOption) =>
    Boolean(option.disabled) || (atLimit && !selectedValues.includes(option.value))

  const toggleOption = (option: MultiSelectOption) => {
    if (disabled || isOptionDisabled(option)) return
    const exists = selectedValues.includes(option.value)
    const next = exists
      ? selectedValues.filter((item) => item !== option.value)
      : [...selectedValues, option.value]
    setSelectedValues(next)
    setAnnouncement(exists ? `Removed ${option.label}` : `Selected ${option.label}`)
  }

  const removeTag = (tagValue: string, tagLabel: string) => {
    if (disabled) return
    const next = selectedValues.filter((item) => item !== tagValue)
    setSelectedValues(next)
    setAnnouncement(`Removed ${tagLabel}`)
    queueMicrotask(() => {
      triggerRef.current?.focus()
    })
  }

  const clearAll = () => {
    if (disabled || selectedValues.length === 0) return
    setSelectedValues([])
    setAnnouncement('Cleared all selections')
    queueMicrotask(() => {
      if (isOpen && searchable) {
        searchInputRef.current?.focus()
      } else {
        triggerRef.current?.focus()
      }
    })
  }

  const openDropdown = (initialIndex?: number) => {
    if (disabled) return
    open()
    const nextIndex =
      initialIndex !== undefined
        ? initialIndex
        : findFirstEnabledIndex(filteredOptions, isOptionDisabled)
    setActiveIndex(nextIndex)
    queueMicrotask(() => {
      if (searchable) {
        searchInputRef.current?.focus()
      } else {
        listboxRef.current?.focus()
      }
    })
  }

  const handleTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return
    switch (event.key) {
      case 'ArrowDown':
      case 'Enter':
      case ' ': {
        event.preventDefault()
        if (isOpen) {
          handleClose(true)
        } else {
          openDropdown(findFirstEnabledIndex(filteredOptions, isOptionDisabled))
        }
        break
      }
      case 'ArrowUp': {
        event.preventDefault()
        if (!isOpen) {
          openDropdown(findLastEnabledIndex(filteredOptions, isOptionDisabled))
        }
        break
      }
      default:
        break
    }
  }

  const handlePopupKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    switch (event.key) {
      case 'ArrowDown': {
        if (filteredOptions.length === 0) return
        event.preventDefault()
        setActiveIndex((prev) => findNextEnabledIndex(filteredOptions, prev, 1, isOptionDisabled))
        break
      }
      case 'ArrowUp': {
        if (filteredOptions.length === 0) return
        event.preventDefault()
        setActiveIndex((prev) => findNextEnabledIndex(filteredOptions, prev, -1, isOptionDisabled))
        break
      }
      case 'Home': {
        if (filteredOptions.length === 0) return
        event.preventDefault()
        setActiveIndex(findFirstEnabledIndex(filteredOptions, isOptionDisabled))
        break
      }
      case 'End': {
        if (filteredOptions.length === 0) return
        event.preventDefault()
        setActiveIndex(findLastEnabledIndex(filteredOptions, isOptionDisabled))
        break
      }
      case 'Enter': {
        if (activeIndex >= 0 && activeIndex < filteredOptions.length) {
          const option = filteredOptions[activeIndex]
          if (option && !isOptionDisabled(option)) {
            event.preventDefault()
            toggleOption(option)
          }
        }
        break
      }
      case ' ': {
        const isTypingInSearch = event.target === searchInputRef.current
        if (!isTypingInSearch && activeIndex >= 0 && activeIndex < filteredOptions.length) {
          const option = filteredOptions[activeIndex]
          if (option && !isOptionDisabled(option)) {
            event.preventDefault()
            toggleOption(option)
          }
        }
        break
      }
      case 'Escape': {
        event.preventDefault()
        handleClose(true)
        break
      }
      default:
        break
    }
  }

  const hasListbox = isOpen && filteredOptions.length > 0
  const activeOption =
    hasListbox && activeIndex >= 0 && activeIndex < filteredOptions.length
      ? filteredOptions[activeIndex]
      : undefined
  const activeDescendantId = activeOption ? `${listboxId}-option-${activeIndex}` : undefined

  const triggerAriaLabel =
    selectedOptions.length > 0 ? `${label}, ${selectedOptions.length} selected` : label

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
      {({ id: triggerId, describedBy, invalid }) => (
        <div ref={containerRef} className="relative w-full">
          <div
            className={cn(
              'flex min-h-[var(--am-control-height)] w-full flex-wrap items-center gap-1.5 rounded-am-md border bg-am-surface px-2.5 py-1.5 text-sm shadow-am-sm transition-colors',
              'focus-within:border-am-primary focus-within:ring-2 focus-within:ring-am-primary/20',
              disabled
                ? 'cursor-not-allowed bg-am-surface-muted/60 opacity-60'
                : 'hover:border-am-muted',
              invalid
                ? 'border-am-danger focus-within:border-am-danger focus-within:ring-am-danger/20'
                : 'border-am-border',
            )}
          >
            {selectedOptions.map((chip) => (
              <span
                key={chip.value}
                className="inline-flex items-center gap-1 rounded-am-full border border-am-border bg-am-secondary py-0.5 pr-1 pl-2.5 text-xs font-medium text-am-secondary-fg"
              >
                <span>{chip.label}</span>
                <button
                  type="button"
                  disabled={disabled}
                  aria-label={`Remove ${chip.label}`}
                  onClick={() => removeTag(chip.value, chip.label)}
                  className="inline-flex size-6 cursor-pointer items-center justify-center rounded-am-full text-am-muted transition-colors hover:bg-am-surface-muted hover:text-am-foreground disabled:pointer-events-none"
                >
                  <CloseIcon aria-hidden="true" className="size-3.5" />
                </button>
              </span>
            ))}

            <button
              ref={triggerRef}
              id={triggerId}
              type="button"
              disabled={disabled}
              aria-haspopup="listbox"
              aria-expanded={isOpen}
              aria-controls={hasListbox ? listboxId : undefined}
              aria-label={triggerAriaLabel}
              aria-describedby={describedBy}
              data-invalid={invalid || undefined}
              onClick={() => {
                if (isOpen) {
                  handleClose(false)
                } else {
                  openDropdown()
                }
              }}
              onKeyDown={handleTriggerKeyDown}
              className="flex min-h-7 min-w-24 flex-1 cursor-pointer items-center justify-between gap-2 rounded-am-sm px-1 text-left text-sm text-am-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-am-focus disabled:cursor-not-allowed"
            >
              <span className="truncate text-am-muted">
                {selectedOptions.length === 0 ? placeholder : `${selectedOptions.length} selected`}
              </span>
              <ChevronDownIcon
                aria-hidden="true"
                className={cn(
                  'size-4 shrink-0 text-am-muted transition-transform',
                  isOpen && 'rotate-180',
                )}
              />
            </button>
          </div>

          {isOpen ? (
            <div className="absolute top-full left-0 z-50 mt-1 w-full overflow-hidden rounded-am-md border border-am-border bg-am-surface shadow-am-md">
              {searchable ? (
                <div className="flex items-center gap-2 border-b border-am-border px-2.5 py-2">
                  <SearchIcon aria-hidden="true" className="size-4 shrink-0 text-am-muted" />
                  <input
                    ref={searchInputRef}
                    type="search"
                    value={searchQuery}
                    placeholder={searchPlaceholder}
                    aria-label={searchPlaceholder}
                    aria-controls={hasListbox ? listboxId : undefined}
                    aria-activedescendant={hasListbox ? activeDescendantId : undefined}
                    onChange={(event) => {
                      setSearchQuery(event.target.value)
                      setActiveIndex(0)
                    }}
                    onKeyDown={handlePopupKeyDown}
                    className="w-full bg-transparent text-sm text-am-foreground placeholder:text-am-muted focus:outline-none"
                  />
                </div>
              ) : null}

              {clearable && selectedValues.length > 0 ? (
                <div className="flex items-center justify-between border-b border-am-border px-3 py-1.5 text-xs">
                  <span className="text-am-muted tabular-nums">
                    {selectedValues.length}
                    {maxSelected !== undefined ? ` / ${maxSelected}` : ''} selected
                  </span>
                  <button
                    type="button"
                    onClick={clearAll}
                    className="inline-flex min-h-7 cursor-pointer items-center rounded-am-sm px-2 font-medium text-am-primary transition-colors hover:bg-am-surface-muted"
                  >
                    Clear all
                  </button>
                </div>
              ) : null}

              {filteredOptions.length > 0 ? (
                <ul
                  ref={listboxRef}
                  id={listboxId}
                  role="listbox"
                  tabIndex={searchable ? -1 : 0}
                  aria-label={label}
                  aria-multiselectable="true"
                  aria-activedescendant={!searchable ? activeDescendantId : undefined}
                  onKeyDown={!searchable ? handlePopupKeyDown : undefined}
                  className="m-0 max-h-60 list-none overflow-y-auto p-1 focus:outline-none"
                >
                  {filteredOptions.map((option, index) => {
                    const isSelected = selectedValues.includes(option.value)
                    const isOptionDisabledState = isOptionDisabled(option)
                    const isActive = index === activeIndex
                    const optionId = `${listboxId}-option-${index}`

                    return (
                      <li
                        key={option.value}
                        id={optionId}
                        role="option"
                        aria-selected={isSelected}
                        aria-disabled={isOptionDisabledState || undefined}
                        onMouseDown={(event) => {
                          event.preventDefault()
                          toggleOption(option)
                        }}
                        onMouseEnter={() => {
                          if (!isOptionDisabledState) {
                            setActiveIndex(index)
                          }
                        }}
                        className={cn(
                          'flex min-h-10 cursor-pointer items-center justify-between gap-2.5 rounded-am-sm px-2.5 py-2 text-sm transition-colors',
                          isActive && 'bg-am-surface-muted',
                          isSelected && 'font-medium text-am-foreground',
                          isOptionDisabledState && 'cursor-not-allowed opacity-50',
                        )}
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span
                            aria-hidden="true"
                            className={cn(
                              'inline-flex size-4 shrink-0 items-center justify-center rounded-am-sm border transition-colors',
                              isSelected
                                ? 'border-am-primary bg-am-primary text-am-primary-fg'
                                : 'border-am-border bg-am-surface',
                            )}
                          >
                            {isSelected ? <CheckIcon className="size-3" /> : null}
                          </span>
                          <div className="flex min-w-0 flex-col">
                            <span className="truncate text-am-foreground">{option.label}</span>
                            {option.description ? (
                              <span className="truncate text-xs text-am-muted">
                                {option.description}
                              </span>
                            ) : null}
                          </div>
                        </div>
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
