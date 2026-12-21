import { useCallback, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { ChevronLeftIcon, ChevronRightIcon } from '../icon'
import { useControllableState } from '../../hooks'
import { cn } from '../../lib/cn'

export interface CalendarGridProps {
  /** Controlled selected date in ISO `YYYY-MM-DD` format. */
  value?: string
  /** Initial selected date in ISO `YYYY-MM-DD` format when uncontrolled. */
  defaultValue?: string
  /** Callback fired when a non-disabled date is selected. */
  onChange?: (value: string) => void
  /** Controlled visible month in ISO `YYYY-MM` or `YYYY-MM-DD` format. */
  month?: string
  /** Initial visible month in ISO `YYYY-MM` or `YYYY-MM-DD` format when uncontrolled. */
  defaultMonth?: string
  /** Callback fired when the visible month changes. */
  onMonthChange?: (monthIso: string) => void
  /** Minimum selectable ISO date (`YYYY-MM-DD`), inclusive. */
  minDate?: string
  /** Maximum selectable ISO date (`YYYY-MM-DD`), inclusive. */
  maxDate?: string
  /** Custom predicate to mark specific ISO dates as disabled. */
  isDateDisabled?: (isoDate: string) => boolean
  /** First day of the week (`0` for Sunday, `1` for Monday). */
  weekStartsOn?: 0 | 1
  /** Renders days from adjacent months inside leading/trailing cells. */
  showOutsideDays?: boolean
  /** BCP 47 locale tag used for month, weekday, and accessible date formatting. */
  locale?: string
  /** Accessible label for the calendar region. */
  label?: string
  /** Accessible label for the previous month button. */
  previousMonthLabel?: string
  /** Accessible label for the next month button. */
  nextMonthLabel?: string
  className?: string
}

interface ParsedDate {
  year: number
  month: number
  day: number
}

interface GridCell {
  iso: string
  day: number
  isCurrentMonth: boolean
}

function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate()
}

function formatIsoDate(year: number, month: number, day: number): string {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

function formatIsoMonth(year: number, month: number): string {
  return `${year}-${String(month).padStart(2, '0')}`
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

function parseYearMonth(input?: string): { year: number; month: number } | null {
  if (!input) return null
  const match = /^(\d{4})-(\d{2})(?:-\d{2})?$/.exec(input)
  if (!match) return null
  const year = Number(match[1])
  const month = Number(match[2])
  if (month < 1 || month > 12) return null
  return { year, month }
}

function getTodayIso(): string {
  const now = new Date()
  return formatIsoDate(now.getFullYear(), now.getMonth() + 1, now.getDate())
}

function addDaysIso(iso: string, deltaDays: number): string {
  const parsed = parseIsoDate(iso)
  if (!parsed) return iso
  const next = new Date(parsed.year, parsed.month - 1, parsed.day + deltaDays)
  return formatIsoDate(next.getFullYear(), next.getMonth() + 1, next.getDate())
}

function addMonthsClampedIso(iso: string, deltaMonths: number): string {
  const parsed = parseIsoDate(iso)
  if (!parsed) return iso
  const totalMonths = parsed.year * 12 + (parsed.month - 1) + deltaMonths
  const nextYear = Math.floor(totalMonths / 12)
  const nextMonth = (((totalMonths % 12) + 12) % 12) + 1
  const clampedDay = Math.min(parsed.day, getDaysInMonth(nextYear, nextMonth))
  return formatIsoDate(nextYear, nextMonth, clampedDay)
}

function getWeekdayLabels(
  locale: string,
  weekStartsOn: 0 | 1,
): Array<{ short: string; long: string }> {
  const shortFormatter = new Intl.DateTimeFormat(locale, { weekday: 'short' })
  const longFormatter = new Intl.DateTimeFormat(locale, { weekday: 'long' })
  // 2024-01-07 is a Sunday
  return Array.from({ length: 7 }, (_, offset) => {
    const dayIndex = (weekStartsOn + offset) % 7
    const date = new Date(2024, 0, 7 + dayIndex)
    return {
      short: shortFormatter.format(date).replace(/\.$/, ''),
      long: longFormatter.format(date),
    }
  })
}

function formatMonthYear(year: number, month: number, locale: string): string {
  return new Intl.DateTimeFormat(locale, {
    month: 'long',
    year: 'numeric',
  }).format(new Date(year, month - 1, 1))
}

function formatAccessibleDate(iso: string, locale: string): string {
  const parsed = parseIsoDate(iso)
  if (!parsed) return iso
  return new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(parsed.year, parsed.month - 1, parsed.day))
}

function buildCalendarWeeks(year: number, month: number, weekStartsOn: 0 | 1): GridCell[][] {
  const firstDayOfMonth = new Date(year, month - 1, 1).getDay()
  const leadingCount = (firstDayOfMonth - weekStartsOn + 7) % 7
  const totalDays = getDaysInMonth(year, month)

  const prevMonthDate = new Date(year, month - 2, 1)
  const prevYear = prevMonthDate.getFullYear()
  const prevMonth = prevMonthDate.getMonth() + 1
  const prevMonthDays = getDaysInMonth(prevYear, prevMonth)

  const nextMonthDate = new Date(year, month, 1)
  const nextYear = nextMonthDate.getFullYear()
  const nextMonth = nextMonthDate.getMonth() + 1

  const cells: GridCell[] = []

  for (let i = leadingCount - 1; i >= 0; i -= 1) {
    const day = prevMonthDays - i
    cells.push({
      iso: formatIsoDate(prevYear, prevMonth, day),
      day,
      isCurrentMonth: false,
    })
  }

  for (let day = 1; day <= totalDays; day += 1) {
    cells.push({
      iso: formatIsoDate(year, month, day),
      day,
      isCurrentMonth: true,
    })
  }

  let trailingDay = 1
  while (cells.length < 42) {
    cells.push({
      iso: formatIsoDate(nextYear, nextMonth, trailingDay),
      day: trailingDay,
      isCurrentMonth: false,
    })
    trailingDay += 1
  }

  const weeks: GridCell[][] = []
  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7))
  }
  return weeks
}

/**
 * Accessible month calendar grid (`role="grid"`) with roving tabindex and
 * full WAI-ARIA arrow, Home/End, and PageUp/PageDown keyboard navigation.
 */
export function CalendarGrid({
  value: controlledValue,
  defaultValue,
  onChange,
  month: controlledMonth,
  defaultMonth,
  onMonthChange,
  minDate,
  maxDate,
  isDateDisabled,
  weekStartsOn = 0,
  showOutsideDays = false,
  locale = 'en-US',
  label = 'Calendar',
  previousMonthLabel = 'Previous month',
  nextMonthLabel = 'Next month',
  className,
}: CalendarGridProps) {
  const todayIso = useMemo(() => getTodayIso(), [])
  const headingId = useId()

  const [selectedIso, setSelectedIso] = useControllableState<string | undefined>({
    value: controlledValue,
    defaultValue,
    onChange: (next) => {
      if (next !== undefined) {
        onChange?.(next)
      }
    },
  })

  const initialYearMonth = useMemo(() => {
    const fromMonthProp = parseYearMonth(controlledMonth ?? defaultMonth)
    if (fromMonthProp) return fromMonthProp
    const fromDate = parseIsoDate(controlledValue ?? defaultValue ?? minDate)
    if (fromDate) return { year: fromDate.year, month: fromDate.month }
    const fromToday = parseIsoDate(todayIso)!
    return { year: fromToday.year, month: fromToday.month }
  }, [controlledMonth, controlledValue, defaultMonth, defaultValue, minDate, todayIso])

  const [uncontrolledView, setUncontrolledView] = useState(initialYearMonth)
  const parsedControlledMonth = parseYearMonth(controlledMonth)
  const viewYear = parsedControlledMonth?.year ?? uncontrolledView.year
  const viewMonth = parsedControlledMonth?.month ?? uncontrolledView.month

  const setViewYearMonth = useCallback(
    (nextYear: number, nextMonth: number) => {
      if (!parsedControlledMonth) {
        setUncontrolledView({ year: nextYear, month: nextMonth })
      }
      onMonthChange?.(formatIsoMonth(nextYear, nextMonth))
    },
    [onMonthChange, parsedControlledMonth],
  )

  const [focusedIso, setFocusedIso] = useState<string>(() => {
    const candidate = controlledValue ?? defaultValue ?? todayIso
    const parsedCandidate = parseIsoDate(candidate)
    if (
      parsedCandidate &&
      parsedCandidate.year === initialYearMonth.year &&
      parsedCandidate.month === initialYearMonth.month
    ) {
      return candidate
    }
    return formatIsoDate(initialYearMonth.year, initialYearMonth.month, 1)
  })

  const pendingFocusIsoRef = useRef<string | null>(null)
  const dayButtonRefs = useRef<Map<string, HTMLButtonElement>>(new Map())

  useEffect(() => {
    const pendingIso = pendingFocusIsoRef.current
    if (!pendingIso) return
    const button = dayButtonRefs.current.get(pendingIso)
    if (button) {
      button.focus()
      pendingFocusIsoRef.current = null
    }
  }, [focusedIso, viewYear, viewMonth])

  const weekdays = useMemo(() => getWeekdayLabels(locale, weekStartsOn), [locale, weekStartsOn])
  const weeks = useMemo(
    () => buildCalendarWeeks(viewYear, viewMonth, weekStartsOn),
    [viewYear, viewMonth, weekStartsOn],
  )
  const monthPrefix = useMemo(() => formatIsoMonth(viewYear, viewMonth), [viewYear, viewMonth])

  const activeTabIso = useMemo(() => {
    if (focusedIso.startsWith(monthPrefix)) return focusedIso
    if (selectedIso && selectedIso.startsWith(monthPrefix)) return selectedIso
    if (todayIso.startsWith(monthPrefix)) return todayIso
    return formatIsoDate(viewYear, viewMonth, 1)
  }, [focusedIso, monthPrefix, selectedIso, todayIso, viewMonth, viewYear])

  const checkDisabled = useCallback(
    (iso: string) =>
      Boolean((minDate && iso < minDate) || (maxDate && iso > maxDate) || isDateDisabled?.(iso)),
    [isDateDisabled, maxDate, minDate],
  )

  const handlePrevMonth = useCallback(() => {
    const nextMonth = viewMonth === 1 ? 12 : viewMonth - 1
    const nextYear = viewMonth === 1 ? viewYear - 1 : viewYear
    setViewYearMonth(nextYear, nextMonth)
  }, [setViewYearMonth, viewMonth, viewYear])

  const handleNextMonth = useCallback(() => {
    const nextMonth = viewMonth === 12 ? 1 : viewMonth + 1
    const nextYear = viewMonth === 12 ? viewYear + 1 : viewYear
    setViewYearMonth(nextYear, nextMonth)
  }, [setViewYearMonth, viewMonth, viewYear])

  const moveFocusToIso = useCallback(
    (targetIso: string) => {
      const parsed = parseIsoDate(targetIso)
      if (!parsed) return
      pendingFocusIsoRef.current = targetIso
      setFocusedIso(targetIso)
      if (parsed.year !== viewYear || parsed.month !== viewMonth) {
        setViewYearMonth(parsed.year, parsed.month)
      }
    },
    [setViewYearMonth, viewMonth, viewYear],
  )

  const handleDayKeyDown = (event: KeyboardEvent<HTMLButtonElement>, iso: string) => {
    let nextIso: string | null = null

    switch (event.key) {
      case 'ArrowRight':
        nextIso = addDaysIso(iso, 1)
        break
      case 'ArrowLeft':
        nextIso = addDaysIso(iso, -1)
        break
      case 'ArrowDown':
        nextIso = addDaysIso(iso, 7)
        break
      case 'ArrowUp':
        nextIso = addDaysIso(iso, -7)
        break
      case 'Home': {
        const parsed = parseIsoDate(iso)
        if (parsed) {
          const dayOfWeek = new Date(parsed.year, parsed.month - 1, parsed.day).getDay()
          const offset = (dayOfWeek - weekStartsOn + 7) % 7
          nextIso = addDaysIso(iso, -offset)
        }
        break
      }
      case 'End': {
        const parsed = parseIsoDate(iso)
        if (parsed) {
          const dayOfWeek = new Date(parsed.year, parsed.month - 1, parsed.day).getDay()
          const offset = 6 - ((dayOfWeek - weekStartsOn + 7) % 7)
          nextIso = addDaysIso(iso, offset)
        }
        break
      }
      case 'PageUp':
        nextIso = addMonthsClampedIso(iso, event.shiftKey ? -12 : -1)
        break
      case 'PageDown':
        nextIso = addMonthsClampedIso(iso, event.shiftKey ? 12 : 1)
        break
      default:
        break
    }

    if (nextIso) {
      event.preventDefault()
      moveFocusToIso(nextIso)
    }
  }

  const handleSelectDay = (iso: string) => {
    setFocusedIso(iso)
    if (checkDisabled(iso)) return
    setSelectedIso(iso)
  }

  return (
    <section
      aria-label={label}
      className={cn(
        'w-fit rounded-am-lg border border-am-border bg-am-surface p-4 shadow-am-sm',
        className,
      )}
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={handlePrevMonth}
          aria-label={previousMonthLabel}
          className="inline-flex size-9 cursor-pointer items-center justify-center rounded-am-md text-am-foreground transition-colors hover:bg-am-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus"
        >
          <ChevronLeftIcon aria-hidden="true" className="size-4" />
        </button>

        <h2
          id={headingId}
          aria-live="polite"
          className="m-0 text-sm font-semibold capitalize text-am-foreground"
        >
          {formatMonthYear(viewYear, viewMonth, locale)}
        </h2>

        <button
          type="button"
          onClick={handleNextMonth}
          aria-label={nextMonthLabel}
          className="inline-flex size-9 cursor-pointer items-center justify-center rounded-am-md text-am-foreground transition-colors hover:bg-am-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus"
        >
          <ChevronRightIcon aria-hidden="true" className="size-4" />
        </button>
      </div>

      <table role="grid" aria-labelledby={headingId} className="border-collapse">
        <thead>
          <tr>
            {weekdays.map((weekday) => (
              <th
                key={weekday.long}
                scope="col"
                abbr={weekday.long}
                className="size-9 pb-1 text-center text-xs font-medium uppercase text-am-muted"
              >
                {weekday.short}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week, weekIndex) => (
            <tr key={`${monthPrefix}-week-${weekIndex}`}>
              {week.map((cell) => {
                if (!cell.isCurrentMonth && !showOutsideDays) {
                  return (
                    <td key={cell.iso} role="gridcell" className="p-0.5 text-center">
                      <span aria-hidden="true" className="inline-flex size-9" />
                    </td>
                  )
                }

                const isSelected = Boolean(selectedIso && cell.iso === selectedIso)
                const isToday = cell.iso === todayIso
                const isDisabled = checkDisabled(cell.iso)
                const isTabTarget = cell.iso === activeTabIso

                return (
                  <td
                    key={cell.iso}
                    role="gridcell"
                    aria-selected={isSelected || undefined}
                    className="p-0.5 text-center"
                  >
                    <button
                      ref={(node) => {
                        if (node) {
                          dayButtonRefs.current.set(cell.iso, node)
                        } else {
                          dayButtonRefs.current.delete(cell.iso)
                        }
                      }}
                      type="button"
                      tabIndex={isTabTarget ? 0 : -1}
                      aria-label={formatAccessibleDate(cell.iso, locale)}
                      aria-current={isToday ? 'date' : undefined}
                      aria-disabled={isDisabled || undefined}
                      onClick={() => handleSelectDay(cell.iso)}
                      onFocus={() => setFocusedIso(cell.iso)}
                      onKeyDown={(event) => handleDayKeyDown(event, cell.iso)}
                      className={cn(
                        'inline-flex size-9 cursor-pointer items-center justify-center rounded-am-md text-xs font-medium transition-colors',
                        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus',
                        isSelected && 'bg-am-primary font-semibold text-am-primary-fg',
                        !isSelected &&
                          !isDisabled &&
                          cell.isCurrentMonth &&
                          'text-am-foreground hover:bg-am-surface-muted',
                        !isSelected &&
                          !isDisabled &&
                          !cell.isCurrentMonth &&
                          'text-am-muted hover:bg-am-surface-muted',
                        !isSelected && isToday && 'border border-am-primary font-semibold',
                        isDisabled && 'cursor-not-allowed text-am-muted opacity-45',
                      )}
                    >
                      {cell.day}
                    </button>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
