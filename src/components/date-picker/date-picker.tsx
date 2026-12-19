import { CalendarIcon, ChevronLeftIcon, ChevronRightIcon, CloseIcon } from '../icon'
import { useCallback, useMemo, useRef, useState } from 'react'
import { useControllableState, useDisclosure, useDismiss } from '../../hooks'
import { cn } from '../../lib/cn'
import { Box, Inline, Span, Stack, Text } from '../../primitives'
import { Field } from '../field/field'

export interface DateRangeValue {
  start?: string
  end?: string
}

export interface DatePreset {
  id: string
  label: string
  range: DateRangeValue
}

export interface DatePickerProps {
  label: string
  hideLabel?: boolean
  hint?: string
  error?: string
  required?: boolean
  id?: string
  value?: string
  defaultValue?: string
  onChange?: (value: string | undefined) => void
  placeholder?: string
  minDate?: string
  maxDate?: string
  disabled?: boolean
  clearable?: boolean
  locale?: string
  className?: string
}

export interface DateRangePickerProps {
  label: string
  hideLabel?: boolean
  hint?: string
  error?: string
  required?: boolean
  id?: string
  value?: DateRangeValue
  defaultValue?: DateRangeValue
  onChange?: (value: DateRangeValue) => void
  placeholder?: string
  minDate?: string
  maxDate?: string
  disabled?: boolean
  clearable?: boolean
  presets?: DatePreset[]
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

function getWeekdayLabels(locale: string): string[] {
  const formatter = new Intl.DateTimeFormat(locale, { weekday: 'short' })
  // 2024-01-07 is a Sunday
  return Array.from({ length: 7 }, (_, index) =>
    formatter.format(new Date(2024, 0, 7 + index)).replace(/\.$/, ''),
  )
}

function getDefaultPresets(): DatePreset[] {
  const today = getTodayIso()
  const parsedToday = parseIsoDate(today)!
  const monthStart = formatIsoDate(parsedToday.year, parsedToday.month, 1)

  return [
    {
      id: 'last-7-days',
      label: 'Últimos 7 dias',
      range: { start: addDaysIso(today, -6), end: today },
    },
    {
      id: 'last-30-days',
      label: 'Últimos 30 dias',
      range: { start: addDaysIso(today, -29), end: today },
    },
    {
      id: 'this-month',
      label: 'Este mês',
      range: { start: monthStart, end: today },
    },
  ]
}

interface CalendarGridProps {
  viewYear: number
  viewMonth: number
  onPrevMonth: () => void
  onNextMonth: () => void
  onSelectDate: (iso: string) => void
  selectedStart?: string
  selectedEnd?: string
  minDate?: string
  maxDate?: string
  locale: string
}

function CalendarGrid({
  viewYear,
  viewMonth,
  onPrevMonth,
  onNextMonth,
  onSelectDate,
  selectedStart,
  selectedEnd,
  minDate,
  maxDate,
  locale,
}: CalendarGridProps) {
  const today = getTodayIso()
  const weekdays = useMemo(() => getWeekdayLabels(locale), [locale])
  const firstWeekday = new Date(viewYear, viewMonth - 1, 1).getDay()
  const totalDays = getDaysInMonth(viewYear, viewMonth)

  const leadingBlanks = Array.from({ length: firstWeekday }, (_, i) => i)
  const days = Array.from({ length: totalDays }, (_, i) => i + 1)

  return (
    <Stack space={3} className="w-[264px]">
      <Inline className="w-full items-center justify-between">
        <button
          type="button"
          onClick={onPrevMonth}
          aria-label="Mês anterior"
          className="inline-flex size-8 items-center justify-center rounded-am-md text-am-foreground transition-colors hover:bg-am-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus"
        >
          <ChevronLeftIcon aria-hidden="true" className="size-4" />
        </button>

        <Span className="text-sm font-semibold capitalize text-am-foreground">
          {formatMonthYear(viewYear, viewMonth, locale)}
        </Span>

        <button
          type="button"
          onClick={onNextMonth}
          aria-label="Próximo mês"
          className="inline-flex size-8 items-center justify-center rounded-am-md text-am-foreground transition-colors hover:bg-am-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus"
        >
          <ChevronRightIcon aria-hidden="true" className="size-4" />
        </button>
      </Inline>

      <Box className="grid grid-cols-7 gap-1 text-center">
        {weekdays.map((dayName) => (
          <Span
            key={dayName}
            className="flex h-7 items-center justify-center text-xs font-medium uppercase text-am-muted"
          >
            {dayName}
          </Span>
        ))}
      </Box>

      <Box className="grid grid-cols-7 gap-1">
        {leadingBlanks.map((blank) => (
          <Span key={`blank-${blank}`} aria-hidden="true" className="size-8" />
        ))}

        {days.map((day) => {
          const iso = formatIsoDate(viewYear, viewMonth, day)
          const isStart = Boolean(selectedStart && iso === selectedStart)
          const isEnd = Boolean(selectedEnd && iso === selectedEnd)
          const isSelected = isStart || isEnd
          const isInRange = Boolean(
            selectedStart && selectedEnd && iso > selectedStart && iso < selectedEnd,
          )
          const isToday = iso === today
          const isDisabled = Boolean((minDate && iso < minDate) || (maxDate && iso > maxDate))

          return (
            <button
              key={iso}
              type="button"
              disabled={isDisabled}
              aria-label={formatAccessibleDate(iso, locale)}
              aria-pressed={isSelected}
              onClick={() => onSelectDate(iso)}
              className={cn(
                'inline-flex size-8 items-center justify-center rounded-am-md text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-am-focus',
                isSelected && 'bg-am-primary font-semibold text-am-primary-fg',
                !isSelected && isInRange && 'bg-am-primary/15 text-am-foreground',
                !isSelected &&
                  !isInRange &&
                  !isDisabled &&
                  'text-am-foreground hover:bg-am-surface-muted',
                !isSelected && isToday && 'border border-am-primary',
                isDisabled && 'cursor-not-allowed text-am-muted opacity-40',
              )}
            >
              {day}
            </button>
          )
        })}
      </Box>
    </Stack>
  )
}

function getInitialMonthYear(referenceIso?: string): { year: number; month: number } {
  const parsed = parseIsoDate(referenceIso) ?? parseIsoDate(getTodayIso())!
  return { year: parsed.year, month: parsed.month }
}

/**
 * Single-date picker with an accessible calendar popover, month navigation,
 * `minDate`/`maxDate` constraints, and optional clear action.
 */
export function DatePicker({
  label,
  hideLabel = false,
  hint,
  error,
  required = false,
  id,
  value: controlledValue,
  defaultValue,
  onChange,
  placeholder = 'Selecionar data',
  minDate,
  maxDate,
  disabled = false,
  clearable = true,
  locale = 'pt-BR',
  className,
}: DatePickerProps) {
  const [value, setValue] = useControllableState<string | undefined>({
    value: controlledValue,
    defaultValue,
    onChange,
  })

  const { isOpen, close, toggle } = useDisclosure()
  const containerRef = useRef<HTMLDivElement>(null)
  useDismiss(containerRef, { enabled: isOpen, onDismiss: close })

  const initial = getInitialMonthYear(value ?? minDate)
  const [viewYear, setViewYear] = useState(initial.year)
  const [viewMonth, setViewMonth] = useState(initial.month)

  const handleToggle = useCallback(() => {
    if (disabled) return
    if (!isOpen) {
      const target = getInitialMonthYear(value ?? minDate)
      setViewYear(target.year)
      setViewMonth(target.month)
    }
    toggle()
  }, [disabled, isOpen, minDate, toggle, value])

  const handlePrevMonth = useCallback(() => {
    setViewMonth((prev) => {
      if (prev === 1) {
        setViewYear((y) => y - 1)
        return 12
      }
      return prev - 1
    })
  }, [])

  const handleNextMonth = useCallback(() => {
    setViewMonth((prev) => {
      if (prev === 12) {
        setViewYear((y) => y + 1)
        return 1
      }
      return prev + 1
    })
  }, [])

  const handleSelectDate = useCallback(
    (iso: string) => {
      setValue(iso)
      close()
    },
    [close, setValue],
  )

  const handleClear = useCallback(() => {
    setValue(undefined)
  }, [setValue])

  const displayValue = value ? formatDisplayDate(value, locale) : null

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
              id={fieldProps.id}
              type="button"
              disabled={disabled}
              aria-expanded={isOpen}
              aria-haspopup="dialog"
              aria-describedby={fieldProps.describedBy}
              data-invalid={fieldProps.invalid || undefined}
              onClick={handleToggle}
              className={cn(
                'flex h-10 w-full items-center justify-between rounded-am-md border bg-am-surface px-3 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus',
                fieldProps.invalid
                  ? 'border-am-danger text-am-foreground'
                  : 'border-am-border text-am-foreground hover:border-am-muted',
                disabled && 'cursor-not-allowed bg-am-surface-muted opacity-60',
                clearable && value && !disabled ? 'pr-16' : 'pr-9',
              )}
            >
              <Span className={cn('truncate', !displayValue && 'text-am-muted')}>
                {displayValue ?? placeholder}
              </Span>
            </button>

            <Inline
              space={1}
              className="pointer-events-none absolute right-2.5 items-center text-am-muted"
            >
              {clearable && value && !disabled ? (
                <button
                  type="button"
                  aria-label="Limpar data"
                  onClick={handleClear}
                  className="pointer-events-auto inline-flex size-6 items-center justify-center rounded-am-sm text-am-muted transition-colors hover:bg-am-surface-muted hover:text-am-foreground focus-visible:outline-2 focus-visible:outline-am-focus"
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
              className="absolute left-0 top-full z-50 mt-2 rounded-am-lg border border-am-border bg-am-surface p-3 shadow-am-md"
            >
              <CalendarGrid
                viewYear={viewYear}
                viewMonth={viewMonth}
                onPrevMonth={handlePrevMonth}
                onNextMonth={handleNextMonth}
                onSelectDate={handleSelectDate}
                selectedStart={value}
                minDate={minDate}
                maxDate={maxDate}
                locale={locale}
              />
            </Box>
          ) : null}
        </Box>
      )}
    </Field>
  )
}

/**
 * Date range picker with start/end selection, highlighted interval,
 * customizable quick presets, and `minDate`/`maxDate` constraints.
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
  placeholder = 'Selecionar período',
  minDate,
  maxDate,
  disabled = false,
  clearable = true,
  presets,
  locale = 'pt-BR',
  className,
}: DateRangePickerProps) {
  const [value, setValue] = useControllableState<DateRangeValue>({
    value: controlledValue,
    defaultValue,
    onChange,
  })

  const { isOpen, close, toggle } = useDisclosure()
  const containerRef = useRef<HTMLDivElement>(null)
  useDismiss(containerRef, { enabled: isOpen, onDismiss: close })

  const resolvedPresets = useMemo(() => presets ?? getDefaultPresets(), [presets])

  const initial = getInitialMonthYear(value?.start ?? minDate)
  const [viewYear, setViewYear] = useState(initial.year)
  const [viewMonth, setViewMonth] = useState(initial.month)

  const handleToggle = useCallback(() => {
    if (disabled) return
    if (!isOpen) {
      const target = getInitialMonthYear(value?.start ?? minDate)
      setViewYear(target.year)
      setViewMonth(target.month)
    }
    toggle()
  }, [disabled, isOpen, minDate, toggle, value?.start])

  const handlePrevMonth = useCallback(() => {
    setViewMonth((prev) => {
      if (prev === 1) {
        setViewYear((y) => y - 1)
        return 12
      }
      return prev - 1
    })
  }, [])

  const handleNextMonth = useCallback(() => {
    setViewMonth((prev) => {
      if (prev === 12) {
        setViewYear((y) => y + 1)
        return 1
      }
      return prev + 1
    })
  }, [])

  const handleSelectDate = useCallback(
    (iso: string) => {
      const start = value?.start
      const end = value?.end

      if (!start || (start && end)) {
        setValue({ start: iso, end: undefined })
        return
      }

      if (iso < start) {
        setValue({ start: iso, end: start })
      } else {
        setValue({ start, end: iso })
      }
      close()
    },
    [close, setValue, value?.end, value?.start],
  )

  const handleSelectPreset = useCallback(
    (preset: DatePreset) => {
      setValue(preset.range)
      if (preset.range.start) {
        const target = getInitialMonthYear(preset.range.start)
        setViewYear(target.year)
        setViewMonth(target.month)
      }
      close()
    },
    [close, setValue],
  )

  const handleClear = useCallback(() => {
    setValue({})
  }, [setValue])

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
              id={fieldProps.id}
              type="button"
              disabled={disabled}
              aria-expanded={isOpen}
              aria-haspopup="dialog"
              aria-describedby={fieldProps.describedBy}
              data-invalid={fieldProps.invalid || undefined}
              onClick={handleToggle}
              className={cn(
                'flex h-10 w-full items-center justify-between rounded-am-md border bg-am-surface px-3 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus',
                fieldProps.invalid
                  ? 'border-am-danger text-am-foreground'
                  : 'border-am-border text-am-foreground hover:border-am-muted',
                disabled && 'cursor-not-allowed bg-am-surface-muted opacity-60',
                clearable && hasValue && !disabled ? 'pr-16' : 'pr-9',
              )}
            >
              <Span className={cn('truncate', !displayValue && 'text-am-muted')}>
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
                  aria-label="Limpar período"
                  onClick={handleClear}
                  className="pointer-events-auto inline-flex size-6 items-center justify-center rounded-am-sm text-am-muted transition-colors hover:bg-am-surface-muted hover:text-am-foreground focus-visible:outline-2 focus-visible:outline-am-focus"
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
              className="absolute left-0 top-full z-50 mt-2 rounded-am-lg border border-am-border bg-am-surface p-3 shadow-am-md"
            >
              <Stack direction={{ mobile: 'column', tablet: 'row' }} space={4}>
                {resolvedPresets.length > 0 ? (
                  <Stack
                    space={1}
                    className="min-w-[140px] border-b border-am-border pb-3 md:border-b-0 md:border-r md:pb-0 md:pr-3"
                  >
                    <Text variant="eyebrow" className="px-2 py-1">
                      Atalhos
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
                            'rounded-am-md px-2.5 py-1.5 text-left text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-am-focus',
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

                <CalendarGrid
                  viewYear={viewYear}
                  viewMonth={viewMonth}
                  onPrevMonth={handlePrevMonth}
                  onNextMonth={handleNextMonth}
                  onSelectDate={handleSelectDate}
                  selectedStart={value?.start}
                  selectedEnd={value?.end}
                  minDate={minDate}
                  maxDate={maxDate}
                  locale={locale}
                />
              </Stack>
            </Box>
          ) : null}
        </Box>
      )}
    </Field>
  )
}
