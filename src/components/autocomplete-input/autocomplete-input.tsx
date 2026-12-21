import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { useControllableState, useDisclosure, useDismiss } from '../../hooks'
import { cn } from '../../lib/cn'
import { VisuallyHidden } from '../../primitives'
import { Field, type FieldProps } from '../field/field'
import { AlertCircleIcon, CheckIcon, CloseIcon, LoaderIcon, SearchIcon } from '../icon'
import { inputVariants } from '../input/input'

export interface AutocompleteOption {
  /** Unique option identifier. */
  value: string
  /** Primary display label inserted on selection by default. */
  label: string
  /** Optional secondary description line. */
  description?: string
  /** Disables selection and keyboard focus for this option. */
  disabled?: boolean
}

export interface AutocompleteInputProps extends Omit<FieldProps, 'children'> {
  /** Static options list used in sync mode or externally managed async mode. */
  options?: AutocompleteOption[]
  /** Async search handler invoked with the trimmed query and an `AbortSignal`. */
  onSearch?: (query: string, signal: AbortSignal) => Promise<AutocompleteOption[]>
  /** Controlled input text value. */
  value?: string
  /** Initial uncontrolled input text value. */
  defaultValue?: string
  /** Callback fired whenever the input text changes. */
  onValueChange?: (value: string) => void
  /** Callback fired when an option is selected from the suggestions list. */
  onSelect?: (option: AutocompleteOption) => void
  /** Behavior after selecting an option: fill input with option label or clear it. */
  selectBehavior?: 'fill' | 'clear'
  /** Custom synchronous filter predicate when `onSearch` is not supplied. */
  filterOption?: (option: AutocompleteOption, query: string) => boolean
  /** Debounce delay in milliseconds before calling `onSearch`. */
  debounceMs?: number
  /** Minimum character count required before opening or querying suggestions. */
  minChars?: number
  /** Opens the suggestions listbox automatically on input focus when eligible. */
  openOnFocus?: boolean
  /** Triggers `onSearch` automatically when focusing an eligible input. */
  searchOnFocus?: boolean
  /** External loading state (combined with internal async loading state). */
  loading?: boolean
  /** Highlights matching query substrings inside option labels. */
  highlightMatch?: boolean
  /** Shows a clear button when the input contains text. */
  clearable?: boolean
  /** Shows a leading search icon inside the input. */
  showSearchIcon?: boolean
  /** Optional custom leading icon element. */
  startIcon?: ReactNode
  /** Visual style variant matching `Input`. */
  variant?: 'default' | 'filled'
  /** Control size matching `Input`. */
  size?: 'sm' | 'md' | 'lg'
  placeholder?: string
  name?: string
  autoComplete?: string
  disabled?: boolean
  readOnly?: boolean
  loadingMessage?: string
  emptyMessage?: string
  errorMessage?: string
  clearLabel?: string
}

function findFirstEnabledIndex(options: AutocompleteOption[]): number {
  return options.findIndex((option) => !option.disabled)
}

function findLastEnabledIndex(options: AutocompleteOption[]): number {
  for (let index = options.length - 1; index >= 0; index -= 1) {
    if (!options[index]?.disabled) return index
  }
  return -1
}

function findNextEnabledIndex(
  options: AutocompleteOption[],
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

function defaultFilterOption(option: AutocompleteOption, query: string): boolean {
  const normalized = query.trim().toLowerCase()
  if (!normalized) return true
  return (
    option.label.toLowerCase().includes(normalized) ||
    (option.description ? option.description.toLowerCase().includes(normalized) : false)
  )
}

function HighlightedLabel({ label, query }: { label: string; query: string }) {
  const trimmed = query.trim()
  if (!trimmed) return <>{label}</>

  const lowerLabel = label.toLowerCase()
  const lowerQuery = trimmed.toLowerCase()
  const matchIndex = lowerLabel.indexOf(lowerQuery)

  if (matchIndex === -1) return <>{label}</>

  const before = label.slice(0, matchIndex)
  const match = label.slice(matchIndex, matchIndex + trimmed.length)
  const after = label.slice(matchIndex + trimmed.length)

  return (
    <>
      {before}
      <mark className="rounded-am-sm bg-am-secondary px-0.5 font-semibold text-am-secondary-fg">
        {match}
      </mark>
      {after}
    </>
  )
}

/**
 * Accessible sync and async autocomplete input implementing the WAI-ARIA combobox pattern
 * with debounced `AbortController` fetching, keyboard navigation, query highlighting, and live status updates.
 */
export function AutocompleteInput({
  options = [],
  onSearch,
  value,
  defaultValue = '',
  onValueChange,
  onSelect,
  selectBehavior = 'fill',
  filterOption = defaultFilterOption,
  debounceMs = 250,
  minChars = 0,
  openOnFocus = true,
  searchOnFocus = false,
  loading = false,
  highlightMatch = true,
  clearable = true,
  showSearchIcon = true,
  startIcon,
  variant = 'default',
  size = 'md',
  placeholder = 'Search...',
  name,
  autoComplete = 'off',
  disabled = false,
  readOnly = false,
  loadingMessage = 'Loading suggestions...',
  emptyMessage = 'No matching suggestions.',
  errorMessage = 'Could not load suggestions.',
  clearLabel = 'Clear input',
  label,
  hideLabel,
  hint,
  error,
  required,
  id,
  className,
}: AutocompleteInputProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const abortControllerRef = useRef<AbortController | null>(null)
  const requestIdRef = useRef(0)
  const skipNextFocusOpenRef = useRef(false)

  const listboxId = useId()
  const { isOpen, open, close } = useDisclosure({ defaultOpen: false })

  const [inputValue, setInputValue] = useControllableState<string>({
    value,
    defaultValue,
    onChange: onValueChange,
  })

  const [asyncOptions, setAsyncOptions] = useState<AutocompleteOption[]>([])
  const [asyncLoading, setAsyncLoading] = useState(false)
  const [asyncError, setAsyncError] = useState<string | null>(null)
  const [selectedValue, setSelectedValue] = useState<string | null>(null)
  const [activeIndex, setActiveIndex] = useState(-1)

  useDismiss(containerRef, {
    enabled: isOpen,
    onDismiss: close,
  })

  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current)
      }
      abortControllerRef.current?.abort()
    }
  }, [])

  const isAsync = Boolean(onSearch)

  const syncFilteredOptions = useMemo(() => {
    if (isAsync) return []
    return options.filter((option) => filterOption(option, inputValue))
  }, [filterOption, inputValue, isAsync, options])

  const displayedOptions = isAsync ? asyncOptions : syncFilteredOptions
  const isLoading = loading || asyncLoading

  const cancelPendingAsync = () => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current)
      debounceTimerRef.current = null
    }
    abortControllerRef.current?.abort()
    abortControllerRef.current = null
  }

  const runAsyncSearch = (query: string) => {
    if (!onSearch) return

    cancelPendingAsync()
    const trimmed = query.trim()

    if (trimmed.length < minChars) {
      setAsyncOptions([])
      setAsyncLoading(false)
      setAsyncError(null)
      return
    }

    const executeFetch = () => {
      const currentRequestId = ++requestIdRef.current
      const controller = new AbortController()
      abortControllerRef.current = controller
      setAsyncLoading(true)
      setAsyncError(null)

      onSearch(trimmed, controller.signal)
        .then((results) => {
          if (controller.signal.aborted || currentRequestId !== requestIdRef.current) {
            return
          }
          setAsyncOptions(results)
          setAsyncLoading(false)
          setActiveIndex(findFirstEnabledIndex(results))
        })
        .catch((err: unknown) => {
          if (controller.signal.aborted || currentRequestId !== requestIdRef.current) {
            return
          }
          if (err instanceof DOMException && err.name === 'AbortError') {
            return
          }
          setAsyncOptions([])
          setAsyncLoading(false)
          setAsyncError(errorMessage)
        })
    }

    if (debounceMs <= 0) {
      executeFetch()
    } else {
      setAsyncLoading(true)
      setAsyncError(null)
      debounceTimerRef.current = setTimeout(executeFetch, debounceMs)
    }
  }

  const handleInputChange = (nextValue: string) => {
    setInputValue(nextValue)
    setSelectedValue(null)

    const meetsMinChars = nextValue.trim().length >= minChars
    if (!meetsMinChars) {
      cancelPendingAsync()
      setAsyncLoading(false)
      setAsyncError(null)
      close()
      return
    }

    if (!isOpen) {
      open()
    }

    if (isAsync) {
      runAsyncSearch(nextValue)
    } else {
      const nextFiltered = options.filter((option) => filterOption(option, nextValue))
      setActiveIndex(findFirstEnabledIndex(nextFiltered))
    }
  }

  const handleSelectOption = (option: AutocompleteOption) => {
    if (option.disabled || disabled || readOnly) return

    cancelPendingAsync()
    setSelectedValue(option.value)
    setInputValue(selectBehavior === 'clear' ? '' : option.label)
    onSelect?.(option)
    close()
    setActiveIndex(-1)
  }

  const handleClear = () => {
    if (disabled || readOnly) return
    cancelPendingAsync()
    setInputValue('')
    setSelectedValue(null)
    setAsyncOptions([])
    setAsyncLoading(false)
    setAsyncError(null)
    setActiveIndex(-1)
    close()
    skipNextFocusOpenRef.current = true
    inputRef.current?.focus()
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (disabled || readOnly) return

    switch (event.key) {
      case 'ArrowDown': {
        event.preventDefault()
        if (!isOpen) {
          if (inputValue.trim().length >= minChars) {
            open()
            setActiveIndex(findFirstEnabledIndex(displayedOptions))
          }
        } else {
          setActiveIndex((prev) => findNextEnabledIndex(displayedOptions, prev, 1))
        }
        break
      }
      case 'ArrowUp': {
        event.preventDefault()
        if (!isOpen) {
          if (inputValue.trim().length >= minChars) {
            open()
            setActiveIndex(findLastEnabledIndex(displayedOptions))
          }
        } else {
          setActiveIndex((prev) => findNextEnabledIndex(displayedOptions, prev, -1))
        }
        break
      }
      case 'Home': {
        if (isOpen && displayedOptions.length > 0) {
          event.preventDefault()
          setActiveIndex(findFirstEnabledIndex(displayedOptions))
        }
        break
      }
      case 'End': {
        if (isOpen && displayedOptions.length > 0) {
          event.preventDefault()
          setActiveIndex(findLastEnabledIndex(displayedOptions))
        }
        break
      }
      case 'Enter': {
        if (isOpen && activeIndex >= 0) {
          const option = displayedOptions[activeIndex]
          if (option && !option.disabled) {
            event.preventDefault()
            handleSelectOption(option)
          }
        }
        break
      }
      case 'Escape': {
        if (isOpen) {
          event.preventDefault()
          close()
          setActiveIndex(-1)
        }
        break
      }
      case 'Tab': {
        if (isOpen) {
          close()
          setActiveIndex(-1)
        }
        break
      }
      default:
        break
    }
  }

  const activeOption =
    isOpen && activeIndex >= 0 && activeIndex < displayedOptions.length
      ? displayedOptions[activeIndex]
      : undefined
  const activeDescendantId = activeOption ? `${listboxId}-option-${activeIndex}` : undefined

  const hasLeadingIcon = Boolean(startIcon) || showSearchIcon
  const showClearButton = clearable && inputValue.length > 0 && !disabled && !readOnly

  let liveStatusText = ''
  if (isOpen) {
    if (isLoading) {
      liveStatusText = loadingMessage
    } else if (asyncError) {
      liveStatusText = asyncError
    } else if (displayedOptions.length === 0) {
      liveStatusText = emptyMessage
    } else {
      liveStatusText = `${displayedOptions.length} ${displayedOptions.length === 1 ? 'suggestion' : 'suggestions'} available.`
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
        <div ref={containerRef} className="relative w-full">
          <div className="relative w-full">
            {hasLeadingIcon ? (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-am-muted"
              >
                {startIcon ?? <SearchIcon aria-hidden="true" className="size-4" />}
              </span>
            ) : null}

            <input
              ref={inputRef}
              id={inputId}
              name={name}
              type="text"
              role="combobox"
              autoComplete={autoComplete}
              aria-expanded={isOpen}
              aria-controls={isOpen ? listboxId : undefined}
              aria-autocomplete="list"
              aria-activedescendant={activeDescendantId}
              aria-invalid={invalid || undefined}
              aria-describedby={describedBy}
              aria-busy={isLoading || undefined}
              required={isRequired}
              disabled={disabled}
              readOnly={readOnly}
              placeholder={placeholder}
              value={inputValue}
              onChange={(event) => handleInputChange(event.target.value)}
              onFocus={() => {
                if (skipNextFocusOpenRef.current) {
                  skipNextFocusOpenRef.current = false
                  return
                }
                if (disabled || readOnly) return
                const meetsMinChars = inputValue.trim().length >= minChars
                if (
                  openOnFocus &&
                  meetsMinChars &&
                  (!isAsync || searchOnFocus || asyncOptions.length > 0)
                ) {
                  open()
                  if (isAsync && searchOnFocus) {
                    runAsyncSearch(inputValue)
                  } else {
                    setActiveIndex(findFirstEnabledIndex(displayedOptions))
                  }
                }
              }}
              onKeyDown={handleKeyDown}
              className={cn(
                inputVariants({ variant, size }),
                hasLeadingIcon && 'pl-10',
                (showClearButton || isLoading) && 'pr-10',
              )}
            />

            {isLoading ? (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-am-primary"
              >
                <LoaderIcon aria-hidden="true" className="size-4 motion-safe:animate-spin" />
              </span>
            ) : showClearButton ? (
              <button
                type="button"
                aria-label={clearLabel}
                onClick={handleClear}
                className="absolute top-1/2 right-2 inline-flex size-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-am-sm text-am-muted transition-colors hover:bg-am-surface-muted hover:text-am-foreground"
              >
                <CloseIcon aria-hidden="true" className="size-4" />
              </button>
            ) : null}
          </div>

          {isOpen ? (
            <div className="absolute z-50 mt-1 max-h-64 w-full overflow-auto rounded-am-md border border-am-border bg-am-surface p-1 shadow-am-md">
              {isLoading ? (
                <div
                  id={listboxId}
                  className="flex items-center gap-2 px-3 py-2.5 text-sm text-am-muted"
                >
                  <LoaderIcon
                    aria-hidden="true"
                    className="size-4 motion-safe:animate-spin text-am-primary"
                  />
                  <span>{loadingMessage}</span>
                </div>
              ) : asyncError ? (
                <div
                  id={listboxId}
                  role="alert"
                  className="flex items-center gap-2 px-3 py-2.5 text-sm font-medium text-am-danger"
                >
                  <AlertCircleIcon aria-hidden="true" className="size-4 shrink-0" />
                  <span>{asyncError}</span>
                </div>
              ) : displayedOptions.length === 0 ? (
                <div id={listboxId} className="px-3 py-2.5 text-sm text-am-muted">
                  {emptyMessage}
                </div>
              ) : (
                <ul id={listboxId} role="listbox" aria-label={label} className="m-0 list-none p-0">
                  {displayedOptions.map((option, index) => {
                    const isSelected = selectedValue === option.value
                    const isActive = index === activeIndex
                    const optionId = `${listboxId}-option-${index}`

                    return (
                      <li
                        key={option.value}
                        id={optionId}
                        role="option"
                        aria-selected={isSelected}
                        aria-disabled={option.disabled || undefined}
                        onMouseDown={(event) => {
                          event.preventDefault()
                          handleSelectOption(option)
                        }}
                        onMouseEnter={() => {
                          if (!option.disabled) {
                            setActiveIndex(index)
                          }
                        }}
                        className={cn(
                          'flex min-h-10 cursor-pointer items-center justify-between gap-2 rounded-am-sm px-3 py-2 text-sm transition-colors',
                          isActive && 'bg-am-surface-muted',
                          isSelected && 'font-medium text-am-primary',
                          option.disabled && 'cursor-not-allowed opacity-50',
                        )}
                      >
                        <span className="flex min-w-0 flex-col">
                          <span className="truncate text-am-foreground">
                            {highlightMatch ? (
                              <HighlightedLabel label={option.label} query={inputValue} />
                            ) : (
                              option.label
                            )}
                          </span>
                          {option.description ? (
                            <span className="truncate text-xs text-am-muted">
                              {option.description}
                            </span>
                          ) : null}
                        </span>
                        {isSelected ? (
                          <CheckIcon
                            aria-hidden="true"
                            className="size-4 shrink-0 text-am-primary"
                          />
                        ) : null}
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>
          ) : null}

          <VisuallyHidden role="status" aria-live="polite" aria-atomic="true">
            {liveStatusText}
          </VisuallyHidden>
        </div>
      )}
    </Field>
  )
}
