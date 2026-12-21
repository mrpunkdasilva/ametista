import { useCallback, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { useControllableState, useDisclosure, useDismiss } from '../../hooks'
import { cn } from '../../lib/cn'
import { Field } from '../field/field'
import { ClockIcon, CloseIcon } from '../icon'

export type TimePickerFormat = '24h' | '12h'

export interface TimePickerProps {
  /** Visible field label (or screen-reader label when `hideLabel` is true). */
  label: string
  /** Visually hides the label while preserving screen-reader association. */
  hideLabel?: boolean
  /** Optional helper text below the input. */
  hint?: string
  /** Optional validation error message. */
  error?: string
  /** Marks the field as required. */
  required?: boolean
  /** Optional HTML `id` for the input element. */
  id?: string
  /** Optional HTML `name` attribute for form submission. */
  name?: string
  /** Controlled 24-hour time value (`HH:mm`). */
  value?: string
  /** Uncontrolled initial 24-hour time value (`HH:mm`). */
  defaultValue?: string
  /** Callback fired when the selected time changes (`HH:mm` or `undefined`). */
  onChange?: (value: string | undefined) => void
  /** Input placeholder shown when empty. */
  placeholder?: string
  /** Display and input parsing format (`'24h'` or `'12h'`). Always emits canonical `'HH:mm'`. */
  format?: TimePickerFormat
  /** Minute increment interval for the picker list and arrow keys. Defaults to `5`. */
  minuteStep?: number
  /** Inclusive lower bound in 24-hour `HH:mm` format. */
  minTime?: string
  /** Inclusive upper bound in 24-hour `HH:mm` format. */
  maxTime?: string
  /** Disables interaction. */
  disabled?: boolean
  /** Shows a clear button when a value is selected. Defaults to `true`. */
  clearable?: boolean
  className?: string
}

interface ParsedTime {
  hours: number
  minutes: number
}

function parseTime24(value?: string): ParsedTime | null {
  if (!value) return null
  const match = /^(\d{1,2}):(\d{2})$/.exec(value.trim())
  if (!match) return null
  const hours = Number(match[1])
  const minutes = Number(match[2])
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null
  return { hours, minutes }
}

function toTotalMinutes(parsed: ParsedTime): number {
  return parsed.hours * 60 + parsed.minutes
}

function formatTime24(hours: number, minutes: number): string {
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`
}

function formatDisplayTime(value: string | undefined, format: TimePickerFormat): string {
  const parsed = parseTime24(value)
  if (!parsed) return ''
  if (format === '24h') {
    return formatTime24(parsed.hours, parsed.minutes)
  }
  const period = parsed.hours >= 12 ? 'PM' : 'AM'
  const hour12 = parsed.hours % 12 === 0 ? 12 : parsed.hours % 12
  return `${String(hour12).padStart(2, '0')}:${String(parsed.minutes).padStart(2, '0')} ${period}`
}

function parseUserTimeInput(raw: string, format: TimePickerFormat): string | null {
  const trimmed = raw.trim()
  if (!trimmed) return null

  const amPmMatch = /^(\d{1,2})(?::(\d{2}))?\s*(am|pm)$/i.exec(trimmed)
  if (amPmMatch) {
    let hours = Number(amPmMatch[1])
    const minutes = amPmMatch[2] ? Number(amPmMatch[2]) : 0
    const meridiem = amPmMatch[3].toLowerCase()
    if (hours < 1 || hours > 12 || minutes < 0 || minutes > 59) return null
    if (meridiem === 'am') {
      hours = hours === 12 ? 0 : hours
    } else {
      hours = hours === 12 ? 12 : hours + 12
    }
    return formatTime24(hours, minutes)
  }

  const colonMatch = /^(\d{1,2}):(\d{2})$/.exec(trimmed)
  if (colonMatch) {
    const hours = Number(colonMatch[1])
    const minutes = Number(colonMatch[2])
    if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null
    if (format === '12h' && hours === 0) return formatTime24(0, minutes)
    return formatTime24(hours, minutes)
  }

  const compactMatch = /^(\d{4})$/.exec(trimmed)
  if (compactMatch) {
    const hours = Number(compactMatch[1].slice(0, 2))
    const minutes = Number(compactMatch[1].slice(2, 4))
    if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null
    return formatTime24(hours, minutes)
  }

  return null
}

function isWithinBounds(
  hours: number,
  minutes: number,
  minTime?: string,
  maxTime?: string,
): boolean {
  const total = hours * 60 + minutes
  const minParsed = parseTime24(minTime)
  const maxParsed = parseTime24(maxTime)
  if (minParsed && total < toTotalMinutes(minParsed)) return false
  if (maxParsed && total > toTotalMinutes(maxParsed)) return false
  return true
}

/**
 * Accessible time selection input combining direct keyboard entry (`HH:mm`),
 * arrow-key stepping, and an interactive hours/minutes dialog popover.
 */
export function TimePicker({
  label,
  hideLabel = false,
  hint,
  error,
  required = false,
  id,
  name,
  value: controlledValue,
  defaultValue,
  onChange,
  placeholder,
  format = '24h',
  minuteStep = 5,
  minTime,
  maxTime,
  disabled = false,
  clearable = true,
  className,
}: TimePickerProps) {
  const [value, setValue] = useControllableState<string | undefined>({
    value: controlledValue,
    defaultValue,
    onChange,
  })

  const resolvedStep = Math.max(1, Math.min(30, Math.round(minuteStep)))
  const [isEditing, setIsEditing] = useState(false)
  const [draft, setDraft] = useState(() => formatDisplayTime(value, format))
  const [announcement, setAnnouncement] = useState('')

  const { isOpen, close, toggle } = useDisclosure()
  const containerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const clearedPendingRef = useRef(false)
  const dialogId = useId()

  const handleDismiss = useCallback(() => {
    close()
    if (containerRef.current?.contains(document.activeElement)) {
      queueMicrotask(() => triggerRef.current?.focus())
    }
  }, [close])

  useDismiss(containerRef, { enabled: isOpen, onDismiss: handleDismiss })

  useEffect(() => {
    if (!isOpen) return
    const firstSelected =
      containerRef.current?.querySelector<HTMLButtonElement>('[data-selected="true"]') ??
      containerRef.current?.querySelector<HTMLButtonElement>(
        '[role="dialog"] button:not(:disabled)',
      )
    firstSelected?.focus()
  }, [isOpen])

  const parsedValue = useMemo(() => parseTime24(value), [value])

  const minuteOptions = useMemo(() => {
    const list: number[] = []
    for (let m = 0; m < 60; m += resolvedStep) {
      list.push(m)
    }
    return list
  }, [resolvedStep])

  const commitTime = useCallback(
    (hours: number, minutes: number, announceText = false) => {
      if (disabled || !isWithinBounds(hours, minutes, minTime, maxTime)) return false
      const next = formatTime24(hours, minutes)
      setValue(next)
      setDraft(formatDisplayTime(next, format))
      if (announceText) {
        setAnnouncement(`${label}: ${formatDisplayTime(next, format)}`)
      }
      return true
    },
    [disabled, format, label, maxTime, minTime, setValue],
  )

  const currentPeriod: 'AM' | 'PM' = parsedValue && parsedValue.hours >= 12 ? 'PM' : 'AM'

  const hourOptions = useMemo(() => {
    if (format === '24h') {
      return Array.from({ length: 24 }, (_, i) => i)
    }
    return [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
  }, [format])

  const to24Hour = useCallback(
    (hourOption: number, period: 'AM' | 'PM') => {
      if (format === '24h') return hourOption
      if (period === 'AM') return hourOption === 12 ? 0 : hourOption
      return hourOption === 12 ? 12 : hourOption + 12
    },
    [format],
  )

  const isHourEnabled = useCallback(
    (hour24: number) => minuteOptions.some((m) => isWithinBounds(hour24, m, minTime, maxTime)),
    [maxTime, minTime, minuteOptions],
  )

  const handleSelectHour = (hourOption: number) => {
    const hour24 = to24Hour(hourOption, currentPeriod)
    const preferredMinute = parsedValue?.minutes ?? minuteOptions[0] ?? 0
    if (isWithinBounds(hour24, preferredMinute, minTime, maxTime)) {
      commitTime(hour24, preferredMinute, true)
      return
    }
    const fallbackMinute = minuteOptions.find((m) => isWithinBounds(hour24, m, minTime, maxTime))
    if (fallbackMinute !== undefined) {
      commitTime(hour24, fallbackMinute, true)
    }
  }

  const handleSelectMinute = (minute: number) => {
    const fallbackHour = hourOptions.find((h) =>
      isWithinBounds(to24Hour(h, currentPeriod), minute, minTime, maxTime),
    )
    const targetHour =
      parsedValue?.hours ?? (fallbackHour !== undefined ? to24Hour(fallbackHour, currentPeriod) : 9)
    commitTime(targetHour, minute, true)
  }

  const handleSelectPeriod = (nextPeriod: 'AM' | 'PM') => {
    if (!parsedValue) {
      const defaultHour = nextPeriod === 'AM' ? 9 : 13
      const firstValidMinute =
        minuteOptions.find((m) => isWithinBounds(defaultHour, m, minTime, maxTime)) ?? 0
      commitTime(defaultHour, firstValidMinute, true)
      return
    }
    const h12 = parsedValue.hours % 12
    const nextHour24 = nextPeriod === 'AM' ? h12 : h12 + 12
    if (isWithinBounds(nextHour24, parsedValue.minutes, minTime, maxTime)) {
      commitTime(nextHour24, parsedValue.minutes, true)
    }
  }

  const stepMinutes = (deltaMinutes: number) => {
    const base = parsedValue ??
      parseTime24(minTime) ?? {
        hours: 9,
        minutes: 0,
      }
    const nextTotal = (toTotalMinutes(base) + deltaMinutes + 1440) % 1440
    const nextHours = Math.floor(nextTotal / 60)
    const nextMinutes = nextTotal % 60
    commitTime(nextHours, nextMinutes, false)
  }

  const commitDraft = () => {
    const trimmed = draft.trim()
    if (!trimmed) {
      if (clearable) {
        setValue(undefined)
        setDraft('')
      } else {
        setDraft(formatDisplayTime(value, format))
      }
      return
    }

    const parsed = parseUserTimeInput(trimmed, format)
    if (parsed) {
      const p = parseTime24(parsed)!
      if (isWithinBounds(p.hours, p.minutes, minTime, maxTime)) {
        setValue(parsed)
        setDraft(formatDisplayTime(parsed, format))
        return
      }
    }
    setDraft(formatDisplayTime(value, format))
  }

  const handleInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (disabled) return

    if (event.key === 'Enter') {
      event.preventDefault()
      commitDraft()
      return
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault()
      stepMinutes(resolvedStep)
      return
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      if (event.altKey) {
        if (!isOpen) toggle()
      } else {
        stepMinutes(-resolvedStep)
      }
    }
  }

  const handleClear = () => {
    clearedPendingRef.current = true
    setValue(undefined)
    setDraft('')
    setAnnouncement(`${label} cleared`)
    inputRef.current?.focus()
  }

  const displayValue = isEditing ? draft : formatDisplayTime(value, format)
  const resolvedPlaceholder = placeholder ?? (format === '12h' ? '09:00 AM' : 'HH:MM')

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
        <div ref={containerRef} className="relative w-full">
          <div className="relative flex w-full items-center">
            <input
              ref={inputRef}
              id={fieldProps.id}
              name={name}
              type="text"
              inputMode="numeric"
              autoComplete="off"
              disabled={disabled}
              required={fieldProps.required}
              placeholder={resolvedPlaceholder}
              aria-describedby={fieldProps.describedBy}
              aria-invalid={fieldProps.invalid || undefined}
              value={displayValue}
              onFocus={() => {
                setIsEditing(true)
                if (clearedPendingRef.current) {
                  clearedPendingRef.current = false
                  setDraft('')
                } else {
                  setDraft(formatDisplayTime(value, format))
                }
              }}
              onBlur={() => {
                clearedPendingRef.current = false
                setIsEditing(false)
                commitDraft()
              }}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={handleInputKeyDown}
              className={cn(
                'h-[var(--am-control-height)] w-full rounded-am-md border bg-am-surface pl-3.5 text-sm text-am-foreground placeholder:text-am-muted tabular-nums shadow-am-sm transition-colors focus-visible:border-am-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-am-primary/20 disabled:cursor-not-allowed disabled:bg-am-surface-muted/60 disabled:opacity-60',
                fieldProps.invalid
                  ? 'border-am-danger focus-visible:border-am-danger focus-visible:ring-am-danger/20'
                  : 'border-am-border hover:border-am-muted',
                clearable && value && !disabled ? 'pr-20' : 'pr-11',
              )}
            />

            <div className="absolute right-1.5 flex items-center gap-0.5">
              {clearable && value && !disabled ? (
                <button
                  type="button"
                  aria-label="Clear time"
                  onClick={handleClear}
                  className="inline-flex size-7 cursor-pointer items-center justify-center rounded-am-sm text-am-muted transition-colors hover:bg-am-surface-muted hover:text-am-foreground focus-visible:outline-2 focus-visible:outline-am-focus"
                >
                  <CloseIcon aria-hidden="true" className="size-3.5" />
                </button>
              ) : null}

              <button
                ref={triggerRef}
                type="button"
                disabled={disabled}
                aria-label="Choose time"
                aria-expanded={isOpen}
                aria-haspopup="dialog"
                aria-controls={isOpen ? dialogId : undefined}
                onClick={() => !disabled && toggle()}
                className="inline-flex size-8 cursor-pointer items-center justify-center rounded-am-sm text-am-muted transition-colors hover:bg-am-surface-muted hover:text-am-foreground focus-visible:outline-2 focus-visible:outline-am-focus disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ClockIcon aria-hidden="true" className="size-4" />
              </button>
            </div>
          </div>

          {isOpen ? (
            <div
              id={dialogId}
              role="dialog"
              aria-label={`${label} selector`}
              className="absolute left-0 top-full z-50 mt-2 w-64 rounded-am-lg border border-am-border bg-am-surface p-3 shadow-am-md"
            >
              <div className="flex gap-2">
                <div role="group" aria-label="Hours" className="flex flex-1 flex-col gap-1">
                  <span className="px-1.5 text-xs font-semibold uppercase tracking-wide text-am-muted">
                    Hour
                  </span>
                  <div className="flex max-h-48 flex-col gap-1 overflow-y-auto pr-1">
                    {hourOptions.map((hourOption) => {
                      const hour24 = to24Hour(hourOption, currentPeriod)
                      const isSelected = parsedValue?.hours === hour24
                      const enabled = isHourEnabled(hour24)
                      const displayHour = String(hourOption).padStart(2, '0')
                      return (
                        <button
                          key={hourOption}
                          type="button"
                          disabled={!enabled}
                          data-selected={isSelected || undefined}
                          aria-pressed={isSelected}
                          aria-label={
                            format === '12h'
                              ? `${hourOption} ${currentPeriod}`
                              : `${displayHour} hours`
                          }
                          onClick={() => handleSelectHour(hourOption)}
                          className={cn(
                            'inline-flex min-h-8 w-full cursor-pointer items-center justify-center rounded-am-sm px-2 text-xs font-medium tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-am-focus',
                            isSelected
                              ? 'bg-am-primary font-semibold text-am-primary-fg'
                              : 'text-am-foreground hover:bg-am-surface-muted',
                            !enabled &&
                              'cursor-not-allowed text-am-muted opacity-40 hover:bg-transparent',
                          )}
                        >
                          {displayHour}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div role="group" aria-label="Minutes" className="flex flex-1 flex-col gap-1">
                  <span className="px-1.5 text-xs font-semibold uppercase tracking-wide text-am-muted">
                    Min
                  </span>
                  <div className="flex max-h-48 flex-col gap-1 overflow-y-auto pr-1">
                    {minuteOptions.map((minute) => {
                      const referenceHour = parsedValue?.hours ?? 9
                      const isSelected = parsedValue?.minutes === minute
                      const enabled = isWithinBounds(referenceHour, minute, minTime, maxTime)
                      const displayMin = String(minute).padStart(2, '0')
                      return (
                        <button
                          key={minute}
                          type="button"
                          disabled={!enabled}
                          aria-pressed={isSelected}
                          aria-label={`${displayMin} minutes`}
                          onClick={() => handleSelectMinute(minute)}
                          className={cn(
                            'inline-flex min-h-8 w-full cursor-pointer items-center justify-center rounded-am-sm px-2 text-xs font-medium tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-am-focus',
                            isSelected
                              ? 'bg-am-primary font-semibold text-am-primary-fg'
                              : 'text-am-foreground hover:bg-am-surface-muted',
                            !enabled &&
                              'cursor-not-allowed text-am-muted opacity-40 hover:bg-transparent',
                          )}
                        >
                          {displayMin}
                        </button>
                      )
                    })}
                  </div>
                </div>

                {format === '12h' ? (
                  <div role="group" aria-label="Period" className="flex w-14 flex-col gap-1">
                    <span className="px-1 text-center text-xs font-semibold uppercase tracking-wide text-am-muted">
                      AM/PM
                    </span>
                    <div className="flex flex-col gap-1">
                      {(['AM', 'PM'] as const).map((period) => {
                        const isSelected = currentPeriod === period && Boolean(parsedValue)
                        return (
                          <button
                            key={period}
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() => handleSelectPeriod(period)}
                            className={cn(
                              'inline-flex min-h-8 w-full cursor-pointer items-center justify-center rounded-am-sm px-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-am-focus',
                              isSelected
                                ? 'bg-am-primary text-am-primary-fg'
                                : 'text-am-foreground hover:bg-am-surface-muted',
                            )}
                          >
                            {period}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                ) : null}
              </div>

              <div className="mt-3 flex justify-end border-t border-am-border pt-2.5">
                <button
                  type="button"
                  onClick={() => {
                    close()
                    queueMicrotask(() => triggerRef.current?.focus())
                  }}
                  className="inline-flex min-h-8 cursor-pointer items-center rounded-am-sm bg-am-secondary px-3 text-xs font-semibold text-am-secondary-fg transition-colors hover:bg-am-secondary-hover focus-visible:outline-2 focus-visible:outline-am-focus"
                >
                  Done
                </button>
              </div>
            </div>
          ) : null}

          <span role="status" aria-live="polite" aria-atomic="true" className="sr-only">
            {announcement}
          </span>
        </div>
      )}
    </Field>
  )
}
