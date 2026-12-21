import { useCallback, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { useControllableState, useDisclosure, useDismiss } from '../../hooks'
import { cn } from '../../lib/cn'
import { Box, Inline, Span, Stack, Text, VisuallyHidden } from '../../primitives'
import { Field } from '../field/field'
import { CalendarIcon, ChevronLeftIcon, ChevronRightIcon, CloseIcon } from '../icon'

export interface DateRangeValue {
  start?: string
  end?: string
}

export interface DateRangePreset {
  id: string
  label: string
  range: DateRangeValue
}

export interface DateRangePickerProps {
  /** Field label associated with the date range trigger. */
  label: string
  /** Visually hides the label while keeping it accessible to screen readers. */
  hideLabel?: boolean
  /** Helper text displayed below the field. */
  hint?: string
  /** Validation error message displayed below the field. */
  error?: string
  /** Marks the field as required. */
  required?: boolean
  /** Optional custom ID for the trigger button. */
  id?: string
  /** Controlled date range value (`YYYY-MM-DD` strings). */
  value?: DateRangeValue
  /** Initial uncontrolled date range value. */
  defaultValue?: DateRangeValue
  /** Callback fired when the range changes. */
  onChange?: (value: DateRangeValue) => void
  /** Placeholder shown when no dates are selected. */
  placeholder?: string
  /** Earliest selectable date in `YYYY-MM-DD` format. */
  minDate?: string
  /** Latest selectable date in `YYYY-MM-DD` format. */
  maxDate?: string
  /** Disables interaction with the picker. */
  disabled?: boolean
  /** Displays a clear button when a start or end date is selected. */
  clearable?: boolean
  /** Accessible label for the clear button. */
  clearLabel?: string
  /** Quick-select range presets; pass `[]` to hide the presets sidebar. */
  presets?: readonly DateRangePreset[]
  /** BCP 47 locale tag used for calendar labels and date formatting (defaults to `'en-US'`). */
  locale?: string
  className?: string
}

interface ParsedDate {
  year: number
  month: number
  day: number
}

function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate()
}

function parseIsoDate(iso?: string): ParsedDate | null {
  if (!iso) return null
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso)
  if (!match) return null
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  if (month < 1 || month > 12) return null
  const maxDay = getDaysInMonth(year, month)
  if (day < 1 || day > maxDay) return null
  return { year, month, day }
}

function formatIsoDate(year: number, month: number, day: number): string {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

function toLocalDate(year: number, month: number, day: number): Date {
  return new Date(year, month - 1, day)
}

function getTodayIso(): string {
  const now = new Date()
  return formatIsoDate(now.getFullYear(), now.getMonth() + 1, now.getDate())
}

function addDaysIso(iso: string, delta: number): string {
  const parsed = parseIsoDate(iso)
  if (!parsed) return iso
  const next = new Date(parsed.year, parsed.month - 1, parsed.day + delta)
  return formatIsoDate(next.getFullYear(), next.getMonth() + 1, next.getDate())
}

function addMonthsIso(iso: string, deltaMonths: number): string {
  const parsed = parseIsoDate(iso)
  if (!parsed) return iso
  const targetMonthIndex = parsed.month - 1 + deltaMonths
  const targetYear = parsed.year + Math.floor(targetMonthIndex / 12)
  const normalizedMonth = (((targetMonthIndex % 12) + 12) % 12) + 1
  const maxDay = getDaysInMonth(targetYear, normalizedMonth)
  return formatIsoDate(targetYear, normalizedMonth, Math.min(parsed.day, maxDay))
}

function formatDisplayDate(iso: string, locale: string): string {
  const parsed = parseIsoDate(iso)
  if (!parsed) return iso
  return new Intl.DateTimeFormat(locale, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(toLocalDate(parsed.year, parsed.month, parsed.day))
}

function formatAccessibleDate(iso: string, locale: string): string {
  const parsed = parseIsoDate(iso)
  if (!parsed) return iso
  return new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(toLocalDate(parsed.year, parsed.month, parsed.day))
}

function formatMonthYear(year: number, month: number, locale: string): string {
  return new Intl.DateTimeFormat(locale, {
    month: 'long',
    year: 'numeric',
  }).format(toLocalDate(year, month, 1))
}

function getWeekdayLabels(locale: string): Array<{ short: string; long: string }> {
  const shortFormatter = new Intl.DateTimeFormat(locale, { weekday: 'short' })
  const longFormatter = new Intl.DateTimeFormat(locale, { weekday: 'long' })
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(2024, 0, 7 + index)
    return {
      short: shortFormatter.format(date).replace(/\.$/, ''),
      long: longFormatter.format(date),
    }
  })
}

function getDefaultPresets(): DateRangePreset[] {
  const today = getTodayIso()
  const parsedToday = parseIsoDate(today)!
  const monthStart = formatIsoDate(parsedToday.year, parsedToday.month, 1)

  return [
    {
      id: 'last-7-days',
      label: 'Last 7 days',
      range: { start: addDaysIso(today, -6), end: today },
    },
    {
      id: 'last-30-days',
      label: 'Last 30 days',
      range: { start: addDaysIso(today, -29), end: today },
    },
    {
      id: 'this-month',
      label: 'This month',
      range: { start: monthStart, end: today },
    },
  ]
}

function getInitialMonthYear(referenceIso?: string): { year: number; month: number } {
  const parsed = parseIsoDate(referenceIso) ?? parseIsoDate(getTodayIso())!
  return { year: parsed.year, month: parsed.month }
}

function isDateDisabled(iso: string, minDate?: string, maxDate?: string): boolean {
  return Boolean((minDate && iso < minDate) || (maxDate && iso > maxDate))
}

/**
 * Accessible start/end date range selector with semantic calendar grid,
 * keyboard arrow navigation, quick presets, and polite range announcements.
 */
export function DateRangePicker({
  label,
  hideLabel = false,
  hint,
  error,
  required = false,
  id,
  value: controlledValue,
  defaultValue = {},
  onChange,
  placeholder = 'Select date range',
  minDate,
  maxDate,
  disabled = false,
  clearable = true,
  clearLabel = 'Clear date range',
  presets,
  locale = 'en-US',
  className,
}: DateRangePickerProps) {
  const [value, setValue] = useControllableState<DateRangeValue>({
    value: controlledValue,
    defaultValue,
    onChange,
  })

  const { isOpen, close, toggle } = useDisclosure()
  const containerRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const gridRef = useRef<HTMLDivElement>(null)
  const monthHeadingId = useId()

  const closeAndRestoreFocus = useCallback(() => {
    close()
    queueMicrotask(() => {
      triggerRef.current?.focus()
    })
  }, [close])

  useDismiss(containerRef, { enabled: isOpen, onDismiss: closeAndRestoreFocus })

  const resolvedPresets = useMemo(() => presets ?? getDefaultPresets(), [presets])
  const weekdays = useMemo(() => getWeekdayLabels(locale), [locale])

  const today = getTodayIso()
  const initial = getInitialMonthYear(value?.start ?? minDate)
  const [viewYear, setViewYear] = useState(initial.year)
  const [viewMonth, setViewMonth] = useState(initial.month)
  const [focusedDate, setFocusedDate] = useState<string>(
    () => value?.start ?? formatIsoDate(initial.year, initial.month, 1),
  )
  const [announcement, setAnnouncement] = useState('')

  const monthLabel = useMemo(
    () => formatMonthYear(viewYear, viewMonth, locale),
    [viewYear, viewMonth, locale],
  )

  const focusDayButton = useCallback((iso: string) => {
    queueMicrotask(() => {
      const btn = gridRef.current?.querySelector<HTMLButtonElement>(`button[data-date="${iso}"]`)
      btn?.focus()
    })
  }, [])

  const handleToggle = useCallback(() => {
    if (disabled) return
    if (!isOpen) {
      const target = getInitialMonthYear(value?.start ?? minDate)
      setViewYear(target.year)
      setViewMonth(target.month)
      const initialFocus =
        value?.start ??
        (today.startsWith(`${target.year}-${String(target.month).padStart(2, '0')}`)
          ? today
          : formatIsoDate(target.year, target.month, 1))
      setFocusedDate(initialFocus)
      focusDayButton(initialFocus)
    }
    toggle()
  }, [disabled, focusDayButton, isOpen, minDate, today, toggle, value?.start])

  const handlePrevMonth = useCallback(() => {
    setViewMonth((prev) => {
      const nextMonth = prev === 1 ? 12 : prev - 1
      const nextYear = prev === 1 ? viewYear - 1 : viewYear
      if (prev === 1) setViewYear(nextYear)
      setFocusedDate(formatIsoDate(nextYear, nextMonth, 1))
      return nextMonth
    })
  }, [viewYear])

  const handleNextMonth = useCallback(() => {
    setViewMonth((prev) => {
      const nextMonth = prev === 12 ? 1 : prev + 1
      const nextYear = prev === 12 ? viewYear + 1 : viewYear
      if (prev === 12) setViewYear(nextYear)
      setFocusedDate(formatIsoDate(nextYear, nextMonth, 1))
      return nextMonth
    })
  }, [viewYear])

  const handleSelectDate = useCallback(
    (iso: string) => {
      const start = value?.start
      const end = value?.end

      if (!start || (start && end)) {
        setValue({ start: iso, end: undefined })
        setFocusedDate(iso)
        setAnnouncement(
          `Start date selected: ${formatAccessibleDate(iso, locale)}. Choose an end date.`,
        )
        return
      }

      const nextRange: DateRangeValue =
        iso < start ? { start: iso, end: start } : { start, end: iso }
      setValue(nextRange)
      setAnnouncement(
        `Date range selected: ${formatAccessibleDate(nextRange.start!, locale)} to ${formatAccessibleDate(nextRange.end!, locale)}.`,
      )
      closeAndRestoreFocus()
    },
    [closeAndRestoreFocus, locale, setValue, value?.end, value?.start],
  )

  const handleSelectPreset = useCallback(
    (preset: DateRangePreset) => {
      setValue(preset.range)
      if (preset.range.start) {
        const target = getInitialMonthYear(preset.range.start)
        setViewYear(target.year)
        setViewMonth(target.month)
        setFocusedDate(preset.range.start)
      }
      setAnnouncement(`Selected preset: ${preset.label}.`)
      closeAndRestoreFocus()
    },
    [closeAndRestoreFocus, setValue],
  )

  const handleClear = useCallback(() => {
    setValue({})
    setAnnouncement('Date range cleared.')
    triggerRef.current?.focus()
  }, [setValue])

  const handleGridKeyDown = useCallback(
    (event: KeyboardEvent<HTMLButtonElement>, currentIso: string) => {
      let nextIso: string | null = null

      switch (event.key) {
        case 'ArrowRight':
          nextIso = addDaysIso(currentIso, 1)
          break
        case 'ArrowLeft':
          nextIso = addDaysIso(currentIso, -1)
          break
        case 'ArrowDown':
          nextIso = addDaysIso(currentIso, 7)
          break
        case 'ArrowUp':
          nextIso = addDaysIso(currentIso, -7)
          break
        case 'Home': {
          const parsed = parseIsoDate(currentIso)
          if (parsed) {
            const dow = toLocalDate(parsed.year, parsed.month, parsed.day).getDay()
            nextIso = addDaysIso(currentIso, -dow)
          }
          break
        }
        case 'End': {
          const parsed = parseIsoDate(currentIso)
          if (parsed) {
            const dow = toLocalDate(parsed.year, parsed.month, parsed.day).getDay()
            nextIso = addDaysIso(currentIso, 6 - dow)
          }
          break
        }
        case 'PageUp':
          nextIso = addMonthsIso(currentIso, -1)
          break
        case 'PageDown':
          nextIso = addMonthsIso(currentIso, 1)
          break
        default:
          return
      }

      if (!nextIso) return
      event.preventDefault()

      const parsedNext = parseIsoDate(nextIso)
      if (!parsedNext) return

      if (parsedNext.year !== viewYear || parsedNext.month !== viewMonth) {
        setViewYear(parsedNext.year)
        setViewMonth(parsedNext.month)
      }
      setFocusedDate(nextIso)
      focusDayButton(nextIso)
    },
    [focusDayButton, viewMonth, viewYear],
  )

  useEffect(() => {
    if (!isOpen) return
    const parsedFocused = parseIsoDate(focusedDate)
    if (!parsedFocused || parsedFocused.year !== viewYear || parsedFocused.month !== viewMonth) {
      setFocusedDate(formatIsoDate(viewYear, viewMonth, 1))
    }
  }, [focusedDate, isOpen, viewMonth, viewYear])

  const weeks = useMemo(() => {
    const firstWeekday = new Date(viewYear, viewMonth - 1, 1).getDay()
    const totalDays = getDaysInMonth(viewYear, viewMonth)
    const cells: Array<string | null> = [
      ...Array.from({ length: firstWeekday }, () => null),
      ...Array.from({ length: totalDays }, (_, i) => formatIsoDate(viewYear, viewMonth, i + 1)),
    ]
    while (cells.length % 7 !== 0) {
      cells.push(null)
    }
    const rows: Array<Array<string | null>> = []
    for (let i = 0; i < cells.length; i += 7) {
      rows.push(cells.slice(i, i + 7))
    }
    return rows
  }, [viewMonth, viewYear])

  const hasValue = Boolean(value?.start || value?.end)
  const displayValue = useMemo(() => {
    if (value?.start && value?.end) {
      return `${formatDisplayDate(value.start, locale)} – ${formatDisplayDate(value.end, locale)}`
    }
    if (value?.start) {
      return `${formatDisplayDate(value.start, locale)} – ...`
    }
    return null
  }, [locale, value?.end, value?.start])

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
      {(fieldProps) => (
        <Box ref={containerRef} className="relative w-full">
          <Box className="relative flex w-full items-center">
            <button
              ref={triggerRef}
              id={fieldProps.id}
              type="button"
              disabled={disabled}
              aria-expanded={isOpen}
              aria-haspopup="dialog"
              aria-describedby={fieldProps.describedBy}
              data-invalid={fieldProps.invalid || undefined}
              onClick={handleToggle}
              className={cn(
                'flex h-[var(--am-control-height)] w-full cursor-pointer items-center justify-between rounded-am-md border bg-am-surface px-3 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus',
                fieldProps.invalid
                  ? 'border-am-danger text-am-foreground'
                  : 'border-am-border text-am-foreground hover:border-am-muted',
                disabled && 'cursor-not-allowed bg-am-surface-muted opacity-60',
                clearable && hasValue && !disabled ? 'pr-16' : 'pr-9',
              )}
            >
              <Span className={cn('truncate tabular-nums', !displayValue && 'text-am-muted')}>
                {displayValue ?? placeholder}
              </Span>
            </button>

            <Inline
              space={1}
              className="pointer-events-none absolute right-2.5 items-center text-am-muted"
            >
              {clearable && hasValue && !disabled ? (
                <button
                  type="button"
                  aria-label={clearLabel}
                  onClick={handleClear}
                  className="pointer-events-auto inline-flex size-7 cursor-pointer items-center justify-center rounded-am-sm text-am-muted transition-colors hover:bg-am-surface-muted hover:text-am-foreground focus-visible:outline-2 focus-visible:outline-am-focus"
                >
                  <CloseIcon aria-hidden="true" className="size-3.5" />
                </button>
              ) : null}
              <CalendarIcon aria-hidden="true" className="size-4 shrink-0" />
            </Inline>
          </Box>

          {isOpen ? (
            <Box
              role="dialog"
              aria-label={label}
              className="absolute top-full left-0 z-50 mt-2 rounded-am-lg border border-am-border bg-am-surface p-3 shadow-am-md"
            >
              <Stack direction={{ mobile: 'column', tablet: 'row' }} space={4}>
                {resolvedPresets.length > 0 ? (
                  <Stack
                    space={1}
                    className="min-w-[144px] border-b border-am-border pb-3 md:border-r md:border-b-0 md:pr-3 md:pb-0"
                  >
                    <Text variant="eyebrow" className="px-2 py-1">
                      Quick ranges
                    </Text>
                    {resolvedPresets.map((preset) => {
                      const isActive =
                        value?.start === preset.range.start && value?.end === preset.range.end
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => handleSelectPreset(preset)}
                          className={cn(
                            'min-h-8 cursor-pointer rounded-am-md px-2.5 py-1.5 text-left text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-am-focus',
                            isActive
                              ? 'bg-am-primary text-am-primary-fg'
                              : 'text-am-foreground hover:bg-am-surface-muted',
                          )}
                        >
                          {preset.label}
                        </button>
                      )
                    })}
                  </Stack>
                ) : null}

                <Stack space={3} className="w-[264px]">
                  <Inline className="w-full items-center justify-between">
                    <button
                      type="button"
                      onClick={handlePrevMonth}
                      aria-label="Previous month"
                      className="inline-flex size-9 cursor-pointer items-center justify-center rounded-am-md text-am-foreground transition-colors hover:bg-am-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus"
                    >
                      <ChevronLeftIcon aria-hidden="true" className="size-4" />
                    </button>

                    <Span
                      id={monthHeadingId}
                      className="text-sm font-semibold capitalize text-am-foreground"
                    >
                      {monthLabel}
                    </Span>

                    <button
                      type="button"
                      onClick={handleNextMonth}
                      aria-label="Next month"
                      className="inline-flex size-9 cursor-pointer items-center justify-center rounded-am-md text-am-foreground transition-colors hover:bg-am-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus"
                    >
                      <ChevronRightIcon aria-hidden="true" className="size-4" />
                    </button>
                  </Inline>

                  <div
                    ref={gridRef}
                    role="grid"
                    aria-labelledby={monthHeadingId}
                    className="flex flex-col gap-1"
                  >
                    <div role="row" className="grid grid-cols-7 gap-1 text-center">
                      {weekdays.map((weekday) => (
                        <div
                          key={weekday.long}
                          role="columnheader"
                          aria-label={weekday.long}
                          className="flex h-7 items-center justify-center text-xs font-medium uppercase text-am-muted"
                        >
                          {weekday.short}
                        </div>
                      ))}
                    </div>

                    {weeks.map((week, weekIndex) => (
                      <div key={weekIndex} role="row" className="grid grid-cols-7 gap-1">
                        {week.map((iso, dayIndex) => {
                          if (!iso) {
                            return (
                              <span
                                key={`blank-${weekIndex}-${dayIndex}`}
                                role="gridcell"
                                aria-hidden="true"
                                className="size-8"
                              />
                            )
                          }

                          const dayNumber = Number(iso.slice(-2))
                          const isStart = Boolean(value?.start && iso === value.start)
                          const isEnd = Boolean(value?.end && iso === value.end)
                          const isSelected = isStart || isEnd
                          const isInRange = Boolean(
                            value?.start && value?.end && iso > value.start && iso < value.end,
                          )
                          const isToday = iso === today
                          const isDayDisabled = isDateDisabled(iso, minDate, maxDate)
                          const isTabTarget = iso === focusedDate

                          return (
                            <div key={iso} role="gridcell" aria-selected={isSelected || isInRange}>
                              <button
                                type="button"
                                data-date={iso}
                                tabIndex={isTabTarget ? 0 : -1}
                                disabled={isDayDisabled}
                                aria-label={formatAccessibleDate(iso, locale)}
                                aria-pressed={isSelected}
                                onClick={() => handleSelectDate(iso)}
                                onKeyDown={(event) => handleGridKeyDown(event, iso)}
                                className={cn(
                                  'inline-flex size-8 cursor-pointer items-center justify-center rounded-am-md text-xs font-medium tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-am-focus',
                                  isSelected && 'bg-am-primary font-semibold text-am-primary-fg',
                                  !isSelected && isInRange && 'bg-am-primary/15 text-am-foreground',
                                  !isSelected &&
                                    !isInRange &&
                                    !isDayDisabled &&
                                    'text-am-foreground hover:bg-am-surface-muted',
                                  !isSelected && isToday && 'border border-am-primary',
                                  isDayDisabled && 'cursor-not-allowed text-am-muted opacity-40',
                                )}
                              >
                                {dayNumber}
                              </button>
                            </div>
                          )
                        })}
                      </div>
                    ))}
                  </div>
                </Stack>
              </Stack>
            </Box>
          ) : null}

          <VisuallyHidden role="status" aria-live="polite" aria-atomic="true">
            {announcement}
          </VisuallyHidden>
        </Box>
      )}
    </Field>
  )
}
