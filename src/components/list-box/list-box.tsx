import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { useControllableState } from '../../hooks'
import { cn } from '../../lib/cn'
import { CheckIcon } from '../icon'

export interface ListBoxOption {
  /** Unique option value submitted on selection. */
  value: string
  /** Primary visible text for the option. */
  label: string
  /** Optional secondary description beneath the label. */
  description?: string
  /** Optional leading icon or visual element. */
  icon?: ReactNode
  /** Optional trailing metadata or badge. */
  badge?: ReactNode
  /** Disables interaction and skips keyboard navigation for this option. */
  disabled?: boolean
}

export interface ListBoxProps {
  /** Options rendered inside the listbox. */
  options: readonly ListBoxOption[]
  /** Visible label rendered above the listbox and linked via `aria-labelledby`. */
  label?: string
  /** Accessible label when no visible `label` is rendered. */
  ariaLabel?: string
  /** Helper text linked via `aria-describedby`. */
  hint?: string
  /** Validation error message linked via `aria-describedby` and `aria-invalid`. */
  error?: string
  /** Marks the listbox as required (`aria-required`). */
  required?: boolean
  /** Disables the entire listbox widget. */
  disabled?: boolean
  /** Enables multi-selection (`aria-multiselectable="true"`). */
  multiple?: boolean
  /** Controlled selected value in single-selection mode. */
  value?: string | null
  /** Initial uncontrolled value in single-selection mode. */
  defaultValue?: string | null
  /** Callback fired when selection changes in single-selection mode. */
  onValueChange?: (value: string | null) => void
  /** Allows deselecting the active option in single-selection mode. */
  allowDeselect?: boolean
  /** Moves selection automatically as arrow keys move focus in single-selection mode. */
  selectionFollowsFocus?: boolean
  /** Controlled selected values in multi-selection mode. */
  values?: string[]
  /** Initial uncontrolled values in multi-selection mode. */
  defaultValues?: string[]
  /** Callback fired when selection changes in multi-selection mode. */
  onValuesChange?: (values: string[]) => void
  /** Message displayed when `options` is empty. */
  emptyMessage?: string
  /** Maximum height Tailwind class or CSS value for scrollable lists. */
  maxHeight?: number | string
  /** Displays a selected count summary above or below the list in multi-select mode. */
  showSelectionCount?: boolean
  id?: string
  className?: string
  listClassName?: string
}

function findFirstEnabledIndex(options: readonly ListBoxOption[]): number {
  return options.findIndex((option) => !option.disabled)
}

function findLastEnabledIndex(options: readonly ListBoxOption[]): number {
  for (let index = options.length - 1; index >= 0; index -= 1) {
    if (!options[index]?.disabled) return index
  }
  return -1
}

function findNextEnabledIndex(
  options: readonly ListBoxOption[],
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
 * Accessible WAI-ARIA Listbox widget supporting single and multi-selection,
 * keyboard navigation (`ArrowUp`, `ArrowDown`, `Home`, `End`, `Space`, `Enter`, `Ctrl/Cmd+A`),
 * and character type-ahead search.
 */
export function ListBox({
  options,
  label,
  ariaLabel,
  hint,
  error,
  required = false,
  disabled = false,
  multiple = false,
  value,
  defaultValue = null,
  onValueChange,
  allowDeselect = false,
  selectionFollowsFocus = false,
  values,
  defaultValues = [],
  onValuesChange,
  emptyMessage = 'No options available.',
  maxHeight = '18rem',
  showSelectionCount = false,
  id,
  className,
  listClassName,
}: ListBoxProps) {
  const generatedId = useId()
  const listboxId = id ?? `listbox-${generatedId}`
  const labelId = `${listboxId}-label`
  const hintId = `${listboxId}-hint`
  const errorId = `${listboxId}-error`

  const listboxRef = useRef<HTMLUListElement>(null)
  const optionRefs = useRef<(HTMLLIElement | null)[]>([])
  const typeAheadBuffer = useRef('')
  const typeAheadTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const [selectedValue, setSelectedValue] = useControllableState<string | null>({
    value,
    defaultValue,
    onChange: onValueChange,
  })

  const [selectedValues, setSelectedValues] = useControllableState<string[]>({
    value: values,
    defaultValue: defaultValues,
    onChange: onValuesChange,
  })

  const initialActiveIndex = useMemo(() => {
    if (multiple && selectedValues.length > 0) {
      const match = options.findIndex((opt) => !opt.disabled && selectedValues.includes(opt.value))
      if (match >= 0) return match
    }
    if (!multiple && selectedValue !== null) {
      const match = options.findIndex((opt) => !opt.disabled && opt.value === selectedValue)
      if (match >= 0) return match
    }
    return findFirstEnabledIndex(options)
  }, [multiple, options, selectedValue, selectedValues])

  const [activeIndex, setActiveIndex] = useState<number>(initialActiveIndex)
  const [isFocused, setIsFocused] = useState(false)

  useEffect(() => {
    if (activeIndex >= options.length || options[activeIndex]?.disabled) {
      setActiveIndex(findFirstEnabledIndex(options))
    }
  }, [activeIndex, options])

  useEffect(() => {
    return () => {
      if (typeAheadTimer.current) {
        clearTimeout(typeAheadTimer.current)
      }
    }
  }, [])

  const isSelected = useCallback(
    (optionValue: string) =>
      multiple ? selectedValues.includes(optionValue) : selectedValue === optionValue,
    [multiple, selectedValue, selectedValues],
  )

  const selectOptionAtIndex = useCallback(
    (index: number) => {
      const option = options[index]
      if (!option || option.disabled || disabled) return

      setActiveIndex(index)

      if (multiple) {
        const exists = selectedValues.includes(option.value)
        const nextValues = exists
          ? selectedValues.filter((item) => item !== option.value)
          : [...selectedValues, option.value]
        setSelectedValues(nextValues)
      } else {
        const nextValue = allowDeselect && selectedValue === option.value ? null : option.value
        setSelectedValue(nextValue)
      }
    },
    [
      allowDeselect,
      disabled,
      multiple,
      options,
      selectedValue,
      selectedValues,
      setSelectedValue,
      setSelectedValues,
    ],
  )

  const moveFocusToIndex = useCallback(
    (nextIndex: number) => {
      if (nextIndex < 0 || nextIndex >= options.length) return
      setActiveIndex(nextIndex)

      const optionEl = optionRefs.current[nextIndex]
      if (optionEl && typeof optionEl.scrollIntoView === 'function') {
        optionEl.scrollIntoView({ block: 'nearest' })
      }

      if (!multiple && selectionFollowsFocus) {
        const option = options[nextIndex]
        if (option && !option.disabled) {
          setSelectedValue(option.value)
        }
      }
    },
    [multiple, options, selectionFollowsFocus, setSelectedValue],
  )

  const handleTypeAhead = (char: string) => {
    if (typeAheadTimer.current) {
      clearTimeout(typeAheadTimer.current)
    }
    typeAheadBuffer.current += char.toLowerCase()
    typeAheadTimer.current = setTimeout(() => {
      typeAheadBuffer.current = ''
    }, 500)

    const query = typeAheadBuffer.current
    const start = activeIndex >= 0 ? activeIndex : -1
    const total = options.length

    for (let offset = 1; offset <= total; offset += 1) {
      const idx = (start + offset) % total
      const opt = options[idx]
      if (opt && !opt.disabled && opt.label.toLowerCase().startsWith(query)) {
        moveFocusToIndex(idx)
        return
      }
    }
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    if (disabled || options.length === 0) return

    switch (event.key) {
      case 'ArrowDown': {
        event.preventDefault()
        moveFocusToIndex(findNextEnabledIndex(options, activeIndex, 1))
        return
      }
      case 'ArrowUp': {
        event.preventDefault()
        moveFocusToIndex(findNextEnabledIndex(options, activeIndex, -1))
        return
      }
      case 'Home': {
        event.preventDefault()
        moveFocusToIndex(findFirstEnabledIndex(options))
        return
      }
      case 'End': {
        event.preventDefault()
        moveFocusToIndex(findLastEnabledIndex(options))
        return
      }
      case 'Enter':
      case ' ': {
        event.preventDefault()
        if (activeIndex >= 0) {
          selectOptionAtIndex(activeIndex)
        }
        return
      }
      case 'a':
      case 'A': {
        if (multiple && (event.ctrlKey || event.metaKey)) {
          event.preventDefault()
          const enabledValues = options.filter((opt) => !opt.disabled).map((opt) => opt.value)
          const allSelected =
            enabledValues.length > 0 && enabledValues.every((val) => selectedValues.includes(val))
          setSelectedValues(allSelected ? [] : enabledValues)
        } else if (!event.ctrlKey && !event.metaKey && !event.altKey) {
          handleTypeAhead(event.key)
        }
        return
      }
      default: {
        if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
          handleTypeAhead(event.key)
        }
      }
    }
  }

  const describedBy =
    [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(' ') || undefined

  const activeOption = activeIndex >= 0 ? options[activeIndex] : undefined
  const activeDescendantId =
    activeOption && !activeOption.disabled ? `${listboxId}-option-${activeIndex}` : undefined

  return (
    <div className={cn('flex w-full flex-col gap-1.5', className)}>
      {label || (multiple && showSelectionCount) ? (
        <div className="flex items-center justify-between gap-2">
          {label ? (
            <span id={labelId} className="text-sm font-medium text-am-foreground">
              {label}
              {required ? (
                <span aria-hidden="true" className="ml-0.5 text-am-danger">
                  *
                </span>
              ) : null}
            </span>
          ) : (
            <span />
          )}
          {multiple && showSelectionCount ? (
            <span className="text-xs font-medium text-am-muted tabular-nums">
              {selectedValues.length} selected
            </span>
          ) : null}
        </div>
      ) : null}

      {options.length === 0 ? (
        <div
          role="status"
          className="rounded-am-md border border-dashed border-am-border bg-am-surface px-3 py-4 text-center text-sm text-am-muted"
        >
          {emptyMessage}
        </div>
      ) : (
        <ul
          ref={listboxRef}
          id={listboxId}
          role="listbox"
          tabIndex={disabled ? -1 : 0}
          aria-label={label ? undefined : (ariaLabel ?? 'Options list')}
          aria-labelledby={label ? labelId : undefined}
          aria-describedby={describedBy}
          aria-multiselectable={multiple || undefined}
          aria-activedescendant={activeDescendantId}
          aria-required={required || undefined}
          aria-invalid={Boolean(error) || undefined}
          aria-disabled={disabled || undefined}
          onFocus={() => {
            setIsFocused(true)
            if (activeIndex < 0) {
              setActiveIndex(findFirstEnabledIndex(options))
            }
          }}
          onBlur={() => setIsFocused(false)}
          onKeyDown={handleKeyDown}
          style={{ maxHeight }}
          className={cn(
            'm-0 flex list-none flex-col gap-0.5 overflow-y-auto rounded-am-md border bg-am-surface p-1 shadow-am-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus',
            error ? 'border-am-danger' : 'border-am-border',
            disabled && 'cursor-not-allowed bg-am-surface-muted/60 opacity-60',
            listClassName,
          )}
        >
          {options.map((option, index) => {
            const selected = isSelected(option.value)
            const isActive = index === activeIndex
            const isOptionDisabled = disabled || Boolean(option.disabled)
            const optionId = `${listboxId}-option-${index}`

            return (
              <li
                key={option.value}
                ref={(el) => {
                  optionRefs.current[index] = el
                }}
                id={optionId}
                role="option"
                aria-selected={selected}
                aria-disabled={isOptionDisabled || undefined}
                onClick={() => {
                  if (isOptionDisabled) return
                  selectOptionAtIndex(index)
                  listboxRef.current?.focus()
                }}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    if (!isOptionDisabled) {
                      selectOptionAtIndex(index)
                    }
                  }
                }}
                className={cn(
                  'flex min-h-9 cursor-pointer items-center justify-between gap-2.5 rounded-am-sm px-2.5 py-1.5 text-sm transition-colors select-none',
                  selected
                    ? 'bg-am-surface-selected font-medium text-am-surface-selected-fg'
                    : 'text-am-foreground hover:bg-am-surface-muted',
                  isFocused && isActive && 'ring-2 ring-inset ring-am-primary/60',
                  !isFocused && isActive && !selected && 'bg-am-surface-muted/60',
                  isOptionDisabled && 'cursor-not-allowed opacity-50 hover:bg-transparent',
                )}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  {multiple ? (
                    <span
                      aria-hidden="true"
                      className={cn(
                        'inline-flex size-4 shrink-0 items-center justify-center rounded-am-sm border transition-colors',
                        selected
                          ? 'border-am-primary bg-am-primary text-am-primary-fg'
                          : 'border-am-border bg-am-surface',
                      )}
                    >
                      {selected ? <CheckIcon className="size-3" /> : null}
                    </span>
                  ) : null}

                  {option.icon ? (
                    <span
                      aria-hidden="true"
                      className="inline-flex shrink-0 items-center text-am-muted"
                    >
                      {option.icon}
                    </span>
                  ) : null}

                  <span className="flex min-w-0 flex-col">
                    <span className="truncate">{option.label}</span>
                    {option.description ? (
                      <span className="truncate text-xs font-normal text-am-muted">
                        {option.description}
                      </span>
                    ) : null}
                  </span>
                </span>

                <span className="flex shrink-0 items-center gap-2">
                  {option.badge}
                  {!multiple && selected ? (
                    <CheckIcon aria-hidden="true" className="size-4 shrink-0 text-am-primary" />
                  ) : null}
                </span>
              </li>
            )
          })}
        </ul>
      )}

      {hint && !error ? (
        <p id={hintId} className="m-0 text-xs text-am-muted">
          {hint}
        </p>
      ) : null}

      {error ? (
        <p id={errorId} role="alert" className="m-0 text-xs font-medium text-am-danger">
          {error}
        </p>
      ) : null}
    </div>
  )
}
