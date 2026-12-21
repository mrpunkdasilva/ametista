import { CheckIcon, ChevronDownIcon, CloseIcon, LoaderIcon } from '../icon'
import { useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { useControllableState, useDisclosure, useDismiss } from '../../hooks'
import { cn } from '../../lib/cn'
import { Box, Inline, List, ListItem, Span, Text } from '../../primitives'
import { Field, type FieldProps } from '../field/field'
import { inputVariants } from '../input/input'

export type ComboboxOption = {
  value: string
  label: string
  description?: string
  disabled?: boolean
}

export interface ComboboxProps extends Omit<FieldProps, 'children'> {
  options: ComboboxOption[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  multiple?: boolean
  values?: string[]
  defaultValues?: string[]
  onValuesChange?: (values: string[]) => void
  query?: string
  onQueryChange?: (query: string) => void
  loading?: boolean
  emptyMessage?: string
  placeholder?: string
  disabled?: boolean
}

function findFirstEnabledIndex(options: ComboboxOption[]): number {
  return options.findIndex((option) => !option.disabled)
}

function findLastEnabledIndex(options: ComboboxOption[]): number {
  for (let i = options.length - 1; i >= 0; i -= 1) {
    if (!options[i]?.disabled) return i
  }
  return -1
}

function findNextEnabledIndex(
  options: ComboboxOption[],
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
 * Accessible combobox supporting single and multiple selection,
 * keyboard navigation, and local or async option filtering.
 */
export function Combobox({
  options,
  value,
  defaultValue,
  onValueChange,
  multiple = false,
  values,
  defaultValues,
  onValuesChange,
  query,
  onQueryChange,
  loading = false,
  emptyMessage = 'No options found.',
  placeholder = 'Select an option...',
  disabled = false,
  label,
  hideLabel,
  hint,
  error,
  required,
  id,
  className,
}: ComboboxProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const listboxId = useId()

  const { isOpen, open, close, toggle } = useDisclosure({ defaultOpen: false })

  const [selectedValue, setSelectedValue] = useControllableState<string>({
    value,
    defaultValue: defaultValue ?? '',
    onChange: onValueChange,
  })

  const [selectedValues, setSelectedValues] = useControllableState<string[]>({
    value: values,
    defaultValue: defaultValues ?? [],
    onChange: onValuesChange,
  })

  const initialQuery = useMemo(() => {
    if (multiple) return ''
    const initialVal = value ?? defaultValue ?? ''
    return options.find((opt) => opt.value === initialVal)?.label ?? ''
  }, [defaultValue, multiple, options, value])

  const [queryValue, setQueryValue] = useControllableState<string>({
    value: query,
    defaultValue: initialQuery,
    onChange: onQueryChange,
  })

  const [activeIndex, setActiveIndex] = useState<number>(-1)

  useDismiss(containerRef, {
    enabled: isOpen,
    onDismiss: close,
  })

  const filteredOptions = useMemo(() => {
    if (onQueryChange) {
      return options
    }
    const normalized = queryValue.trim().toLowerCase()
    if (!normalized) return options
    return options.filter(
      (option) =>
        option.label.toLowerCase().includes(normalized) ||
        (option.description ? option.description.toLowerCase().includes(normalized) : false),
    )
  }, [onQueryChange, options, queryValue])

  const isOptionSelected = (optionValue: string) => {
    if (multiple) {
      return selectedValues.includes(optionValue)
    }
    return selectedValue === optionValue
  }

  const selectOption = (option: ComboboxOption) => {
    if (option.disabled || disabled) return

    if (multiple) {
      const exists = selectedValues.includes(option.value)
      const next = exists
        ? selectedValues.filter((val) => val !== option.value)
        : [...selectedValues, option.value]
      setSelectedValues(next)
      setQueryValue('')
      inputRef.current?.focus()
    } else {
      setSelectedValue(option.value)
      setQueryValue(option.label)
      close()
    }
  }

  const removeChip = (chipValue: string) => {
    if (disabled) return
    setSelectedValues(selectedValues.filter((val) => val !== chipValue))
    inputRef.current?.focus()
  }

  const handleInputChange = (nextQuery: string) => {
    setQueryValue(nextQuery)
    if (!isOpen) {
      open()
    }
    const nextFiltered = onQueryChange
      ? options
      : options.filter((opt) => {
          const normalized = nextQuery.trim().toLowerCase()
          if (!normalized) return true
          return (
            opt.label.toLowerCase().includes(normalized) ||
            (opt.description ? opt.description.toLowerCase().includes(normalized) : false)
          )
        })
    setActiveIndex(findFirstEnabledIndex(nextFiltered))
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (disabled) return

    switch (event.key) {
      case 'ArrowDown': {
        event.preventDefault()
        if (!isOpen) {
          open()
          setActiveIndex(findFirstEnabledIndex(filteredOptions))
        } else {
          setActiveIndex((prev) => findNextEnabledIndex(filteredOptions, prev, 1))
        }
        break
      }
      case 'ArrowUp': {
        event.preventDefault()
        if (!isOpen) {
          open()
          setActiveIndex(findLastEnabledIndex(filteredOptions))
        } else {
          setActiveIndex((prev) => findNextEnabledIndex(filteredOptions, prev, -1))
        }
        break
      }
      case 'Home': {
        if (isOpen) {
          event.preventDefault()
          setActiveIndex(findFirstEnabledIndex(filteredOptions))
        }
        break
      }
      case 'End': {
        if (isOpen) {
          event.preventDefault()
          setActiveIndex(findLastEnabledIndex(filteredOptions))
        }
        break
      }
      case 'Enter': {
        if (isOpen && activeIndex >= 0) {
          const option = filteredOptions[activeIndex]
          if (option && !option.disabled) {
            event.preventDefault()
            selectOption(option)
          }
        }
        break
      }
      case 'Escape': {
        if (isOpen) {
          event.preventDefault()
          close()
        }
        break
      }
      default:
        break
    }
  }

  const activeOption =
    isOpen && activeIndex >= 0 && activeIndex < filteredOptions.length
      ? filteredOptions[activeIndex]
      : undefined

  const activeDescendantId = activeOption ? `${listboxId}-option-${activeIndex}` : undefined

  const selectedChipOptions = useMemo(() => {
    if (!multiple) return []
    return selectedValues.map((val) => {
      const match = options.find((opt) => opt.value === val)
      return { value: val, label: match?.label ?? val }
    })
  }, [multiple, options, selectedValues])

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
        <Box ref={containerRef} className="relative w-full">
          {multiple && selectedChipOptions.length > 0 ? (
            <Inline space={1.5} verticalSpace={1.5} className="mb-2">
              {selectedChipOptions.map((chip) => (
                <Span
                  key={chip.value}
                  className="inline-flex items-center gap-1 rounded-am-full border border-am-border bg-am-secondary px-2.5 py-0.5 text-xs font-medium text-am-secondary-fg"
                >
                  <Span>{chip.label}</Span>
                  <button
                    type="button"
                    disabled={disabled}
                    aria-label={`Remove ${chip.label}`}
                    onClick={() => removeChip(chip.value)}
                    className="inline-flex size-6 items-center justify-center rounded-am-full text-am-muted transition-colors hover:bg-am-surface-muted hover:text-am-foreground focus-visible:outline-2 focus-visible:outline-am-focus disabled:pointer-events-none disabled:opacity-50"
                  >
                    <CloseIcon aria-hidden="true" className="size-3" />
                  </button>
                </Span>
              ))}
            </Inline>
          ) : null}

          <Box className="relative w-full">
            <input
              ref={inputRef}
              id={inputId}
              type="text"
              role="combobox"
              aria-expanded={isOpen}
              aria-controls={listboxId}
              aria-autocomplete="list"
              aria-activedescendant={activeDescendantId}
              aria-invalid={invalid || undefined}
              aria-describedby={describedBy}
              required={isRequired}
              disabled={disabled}
              placeholder={placeholder}
              value={queryValue}
              onChange={(event) => handleInputChange(event.target.value)}
              onFocus={() => {
                if (!disabled && !isOpen) {
                  open()
                  setActiveIndex(findFirstEnabledIndex(filteredOptions))
                }
              }}
              onKeyDown={handleKeyDown}
              className={cn(inputVariants(), 'pr-10')}
            />
            <button
              type="button"
              tabIndex={-1}
              disabled={disabled}
              aria-label={isOpen ? 'Close options' : 'Open options'}
              onClick={() => {
                if (disabled) return
                toggle()
                if (!isOpen) {
                  setActiveIndex(findFirstEnabledIndex(filteredOptions))
                }
                inputRef.current?.focus()
              }}
              className="absolute top-1/2 right-2 inline-flex size-7 -translate-y-1/2 items-center justify-center rounded-am-sm text-am-muted transition-colors hover:bg-am-surface-muted hover:text-am-foreground disabled:pointer-events-none disabled:opacity-50"
            >
              <ChevronDownIcon
                aria-hidden="true"
                className={cn('size-4 transition-transform', isOpen && 'rotate-180')}
              />
            </button>
          </Box>

          {isOpen ? (
            <Box className="absolute z-50 mt-1 max-h-60 w-full overflow-auto rounded-am-md border border-am-border bg-am-surface p-1 shadow-am-md">
              {loading ? (
                <Box
                  role="status"
                  className="flex items-center gap-2 px-3 py-2.5 text-sm text-am-muted"
                >
                  <LoaderIcon
                    aria-hidden="true"
                    className="size-4 motion-safe:animate-spin text-am-primary"
                  />
                  <Text variant="body-small" color="muted">
                    Loading options...
                  </Text>
                </Box>
              ) : filteredOptions.length === 0 ? (
                <Box role="status" className="px-3 py-2.5">
                  <Text variant="body-small" color="muted">
                    {emptyMessage}
                  </Text>
                </Box>
              ) : null}

              <List
                id={listboxId}
                role="listbox"
                aria-label={label}
                aria-multiselectable={multiple || undefined}
                className={cn(
                  'm-0 list-none p-0',
                  (loading || filteredOptions.length === 0) && 'hidden',
                )}
              >
                {!loading
                  ? filteredOptions.map((option, index) => {
                      const selected = isOptionSelected(option.value)
                      const isActive = index === activeIndex
                      const optionId = `${listboxId}-option-${index}`

                      return (
                        <ListItem
                          key={option.value}
                          id={optionId}
                          role="option"
                          aria-selected={selected}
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
                            'flex cursor-pointer items-center justify-between gap-2 rounded-am-sm px-3 py-2 text-sm transition-colors',
                            isActive && 'bg-am-surface-muted',
                            selected && 'font-medium text-am-primary',
                            option.disabled && 'cursor-not-allowed opacity-50',
                          )}
                        >
                          <Box className="flex min-w-0 flex-col">
                            <Span className="truncate text-am-foreground">{option.label}</Span>
                            {option.description ? (
                              <Span className="truncate text-xs text-am-muted">
                                {option.description}
                              </Span>
                            ) : null}
                          </Box>
                          {selected ? (
                            <CheckIcon
                              aria-hidden="true"
                              className="size-4 shrink-0 text-am-primary"
                            />
                          ) : null}
                        </ListItem>
                      )
                    })
                  : null}
              </List>
            </Box>
          ) : null}
        </Box>
      )}
    </Field>
  )
}
