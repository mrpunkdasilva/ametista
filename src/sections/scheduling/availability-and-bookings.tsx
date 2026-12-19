import { useMemo, useState } from 'react'
import { Alert } from '../../components/alert/alert'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { DatePicker } from '../../components/date-picker/date-picker'
import { EmptyState } from '../../components/empty-state/empty-state'
import {
  CalendarIcon,
  ClockIcon,
  DownloadIcon,
  GlobeIcon,
  MailIcon,
  PlusIcon,
  RefreshCwIcon,
  TrashIcon,
  UserIcon,
  XCircleIcon,
} from '../../components/icon'
import { Input } from '../../components/input/input'
import { Select, type SelectOption } from '../../components/select/select'
import { Switch } from '../../components/switch/switch'
import { cn } from '../../lib/cn'
import { Article, Box, Grid, Heading, Inline, Region, Span, Stack, Text } from '../../primitives'
import type { BookingModality } from './booking-link-flow'

export type WeekdayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun'

export interface WeeklyDayRule {
  day: WeekdayKey
  label: string
  active: boolean
  startTime: string
  endTime: string
}

export interface BlockedDateRule {
  id: string
  date: string
  reason?: string
}

export interface AvailabilityRules {
  timezone: string
  weeklyDays: WeeklyDayRule[]
  bufferBeforeMinutes: number
  bufferAfterMinutes: number
  minimumNoticeHours: number
  blockedDates: BlockedDateRule[]
}

export interface AvailabilityRulesEditorProps {
  initialRules?: Partial<AvailabilityRules>
  timezoneOptions?: readonly SelectOption[]
  onSave?: (rules: AvailabilityRules) => void
  className?: string
}

export type ScheduledEventStatus = 'confirmed' | 'rescheduled' | 'cancelled'

export interface ScheduledEventItem {
  id: string
  title: string
  attendeeName: string
  attendeeEmail: string
  date: string
  timeSlot: string
  durationMinutes: number
  timezone: string
  modality: BookingModality
  locationLabel: string
  status: ScheduledEventStatus
  notes?: string
  cancellationReason?: string
}

export interface ScheduledEventsPanelProps {
  events: readonly ScheduledEventItem[]
  availableRescheduleSlots?: readonly string[]
  onReschedule?: (eventId: string, newDate: string, newTimeSlot: string) => void
  onCancel?: (eventId: string, reason?: string) => void
  onExportIcs?: (event: ScheduledEventItem) => void
  title?: string
  subtitle?: string
  className?: string
}

const DEFAULT_WEEKLY_DAYS: WeeklyDayRule[] = [
  { day: 'mon', label: 'Segunda-feira', active: true, startTime: '09:00', endTime: '18:00' },
  { day: 'tue', label: 'Terça-feira', active: true, startTime: '09:00', endTime: '18:00' },
  { day: 'wed', label: 'Quarta-feira', active: true, startTime: '09:00', endTime: '18:00' },
  { day: 'thu', label: 'Quinta-feira', active: true, startTime: '09:00', endTime: '18:00' },
  { day: 'fri', label: 'Sexta-feira', active: true, startTime: '09:00', endTime: '17:00' },
  { day: 'sat', label: 'Sábado', active: false, startTime: '09:00', endTime: '12:00' },
  { day: 'sun', label: 'Domingo', active: false, startTime: '09:00', endTime: '12:00' },
]

const BUFFER_OPTIONS: readonly SelectOption[] = [
  { label: 'Sem intervalo (0 min)', value: '0' },
  { label: '5 minutos', value: '5' },
  { label: '10 minutos', value: '10' },
  { label: '15 minutos', value: '15' },
  { label: '30 minutos', value: '30' },
]

const NOTICE_OPTIONS: readonly SelectOption[] = [
  { label: '1 hora de antecedência', value: '1' },
  { label: '4 horas de antecedência', value: '4' },
  { label: '12 horas de antecedência', value: '12' },
  { label: '24 horas de antecedência', value: '24' },
  { label: '48 horas de antecedência', value: '48' },
]

const DEFAULT_TIMEZONE_OPTIONS: readonly SelectOption[] = [
  { label: 'América/São Paulo (BRT, UTC-3)', value: 'America/Sao_Paulo' },
  { label: 'América/Nova York (EDT, UTC-4)', value: 'America/New_York' },
  { label: 'Europa/Lisboa (WEST, UTC+1)', value: 'Europe/Lisbon' },
  { label: 'UTC', value: 'UTC' },
]

const STATUS_META: Record<
  ScheduledEventStatus,
  { label: string; tone: 'success' | 'warning' | 'danger' }
> = {
  confirmed: { label: 'Confirmado', tone: 'success' },
  rescheduled: { label: 'Reagendado', tone: 'warning' },
  cancelled: { label: 'Cancelado', tone: 'danger' },
}

const MODALITY_LABELS: Record<BookingModality, string> = {
  online: 'Online',
  'in-person': 'Presencial',
  phone: 'Telefone',
}

const DEFAULT_RESCHEDULE_SLOTS = ['09:00', '10:30', '14:00', '15:30', '17:00']

/**
 * Editor for weekly working hours, buffer intervals between meetings,
 * minimum booking notice, and blocked dates (holidays / PTO).
 */
export function AvailabilityRulesEditor({
  initialRules,
  timezoneOptions = DEFAULT_TIMEZONE_OPTIONS,
  onSave,
  className,
}: AvailabilityRulesEditorProps) {
  const [timezone, setTimezone] = useState(initialRules?.timezone ?? 'America/Sao_Paulo')
  const [weeklyDays, setWeeklyDays] = useState<WeeklyDayRule[]>(
    initialRules?.weeklyDays ?? DEFAULT_WEEKLY_DAYS,
  )
  const [bufferBefore, setBufferBefore] = useState(
    String(initialRules?.bufferBeforeMinutes ?? 10),
  )
  const [bufferAfter, setBufferAfter] = useState(
    String(initialRules?.bufferAfterMinutes ?? 10),
  )
  const [minimumNotice, setMinimumNotice] = useState(
    String(initialRules?.minimumNoticeHours ?? 4),
  )
  const [blockedDates, setBlockedDates] = useState<BlockedDateRule[]>(
    initialRules?.blockedDates ?? [],
  )
  const [newBlockedDate, setNewBlockedDate] = useState<string | undefined>(undefined)
  const [newBlockedReason, setNewBlockedReason] = useState('')
  const [blockError, setBlockError] = useState<string | null>(null)
  const [savedNotice, setSavedNotice] = useState(false)

  const handleToggleDay = (dayKey: WeekdayKey) => {
    setSavedNotice(false)
    setWeeklyDays((prev) =>
      prev.map((item) => (item.day === dayKey ? { ...item, active: !item.active } : item)),
    )
  }

  const handleTimeChange = (
    dayKey: WeekdayKey,
    field: 'startTime' | 'endTime',
    value: string,
  ) => {
    setSavedNotice(false)
    setWeeklyDays((prev) =>
      prev.map((item) => (item.day === dayKey ? { ...item, [field]: value } : item)),
    )
  }

  const handleAddBlockedDate = () => {
    if (!newBlockedDate) {
      setBlockError('Selecione uma data para bloquear.')
      return
    }
    if (blockedDates.some((entry) => entry.date === newBlockedDate)) {
      setBlockError('Esta data já está bloqueada.')
      return
    }

    setBlockError(null)
    setSavedNotice(false)
    setBlockedDates((prev) => [
      ...prev,
      {
        id: `block-${newBlockedDate}`,
        date: newBlockedDate,
        reason: newBlockedReason.trim() || undefined,
      },
    ])
    setNewBlockedDate(undefined)
    setNewBlockedReason('')
  }

  const handleRemoveBlockedDate = (id: string) => {
    setSavedNotice(false)
    setBlockedDates((prev) => prev.filter((item) => item.id !== id))
  }

  const handleSave = () => {
    const payload: AvailabilityRules = {
      timezone,
      weeklyDays,
      bufferBeforeMinutes: Number(bufferBefore),
      bufferAfterMinutes: Number(bufferAfter),
      minimumNoticeHours: Number(minimumNotice),
      blockedDates,
    }
    setSavedNotice(true)
    onSave?.(payload)
  }

  return (
    <Region aria-label="Editor de disponibilidade" className={cn('w-full', className)}>
      <Box padding={6} radius="lg" border background="surface">
        <Stack space={6}>
          <Inline align="center" wrap className="justify-between gap-4">
            <Stack space={1}>
              <Heading level={2} variant="title-2">
                Regras de disponibilidade
              </Heading>
              <Text variant="body" color="muted">
                Configure seus horários semanais, intervalos entre reuniões e datas bloqueadas.
              </Text>
            </Stack>
            <Button type="button" variant="primary" onClick={handleSave}>
              Salvar disponibilidade
            </Button>
          </Inline>

          {savedNotice ? (
            <Alert title="Disponibilidade atualizada" tone="success">
              Suas regras de agenda e bloqueios foram salvos com sucesso.
            </Alert>
          ) : null}

          <Grid columns={{ mobile: 1, desktop: 3 }} space={6}>
            {/* Weekly hours */}
            <Stack space={3} className="lg:col-span-2">
              <Heading level={3} variant="title-3">
                Horários semanais
              </Heading>
              <Stack space={2}>
                {weeklyDays.map((dayRule) => (
                  <Box
                    key={dayRule.day}
                    padding={3}
                    radius="md"
                    border
                    background={dayRule.active ? 'surface' : 'muted'}
                  >
                    <Grid columns={{ mobile: 1, tablet: 3 }} space={3} className="items-center">
                      <Switch
                        label={dayRule.label}
                        checked={dayRule.active}
                        onChange={() => handleToggleDay(dayRule.day)}
                      />

                      {dayRule.active ? (
                        <>
                          <Input
                            label={`Início (${dayRule.label})`}
                            type="time"
                            value={dayRule.startTime}
                            onChange={(event) =>
                              handleTimeChange(dayRule.day, 'startTime', event.target.value)
                            }
                          />
                          <Input
                            label={`Fim (${dayRule.label})`}
                            type="time"
                            value={dayRule.endTime}
                            onChange={(event) =>
                              handleTimeChange(dayRule.day, 'endTime', event.target.value)
                            }
                          />
                        </>
                      ) : (
                        <Text variant="caption" color="muted" className="sm:col-span-2">
                          Indisponível neste dia
                        </Text>
                      )}
                    </Grid>
                  </Box>
                ))}
              </Stack>
            </Stack>

            {/* Buffers, timezone & blocked dates */}
            <Stack space={5}>
              <Stack space={3}>
                <Heading level={3} variant="title-3">
                  Intervalos e fuso
                </Heading>
                <Select
                  label="Fuso horário padrão"
                  options={timezoneOptions}
                  value={timezone}
                  onValueChange={(next) => {
                    if (next) {
                      setTimezone(next)
                      setSavedNotice(false)
                    }
                  }}
                />
                <Select
                  label="Buffer antes da reunião"
                  options={BUFFER_OPTIONS}
                  value={bufferBefore}
                  onValueChange={(next) => {
                    if (next) {
                      setBufferBefore(next)
                      setSavedNotice(false)
                    }
                  }}
                />
                <Select
                  label="Buffer após a reunião"
                  options={BUFFER_OPTIONS}
                  value={bufferAfter}
                  onValueChange={(next) => {
                    if (next) {
                      setBufferAfter(next)
                      setSavedNotice(false)
                    }
                  }}
                />
                <Select
                  label="Antecedência mínima"
                  options={NOTICE_OPTIONS}
                  value={minimumNotice}
                  onValueChange={(next) => {
                    if (next) {
                      setMinimumNotice(next)
                      setSavedNotice(false)
                    }
                  }}
                />
              </Stack>

              <Stack space={3} className="border-t border-am-border pt-4">
                <Heading level={3} variant="title-3">
                  Datas bloqueadas
                </Heading>

                {blockError ? (
                  <Alert title="Não foi possível bloquear" tone="danger">
                    {blockError}
                  </Alert>
                ) : null}

                <DatePicker
                  label="Data para bloqueio"
                  value={newBlockedDate}
                  onChange={(next) => {
                    setNewBlockedDate(next)
                    setBlockError(null)
                  }}
                />

                <Input
                  label="Motivo do bloqueio (opcional)"
                  placeholder="Ex.: Feriado nacional, férias"
                  value={newBlockedReason}
                  onChange={(event) => setNewBlockedReason(event.target.value)}
                />

                <Button type="button" variant="tertiary" size="sm" onClick={handleAddBlockedDate}>
                  <PlusIcon aria-hidden="true" className="size-4" />
                  <Span>Adicionar bloqueio</Span>
                </Button>

                {blockedDates.length > 0 ? (
                  <Stack space={2}>
                    {blockedDates.map((entry) => (
                      <Inline
                        key={entry.id}
                        align="center"
                        className="justify-between rounded-am-md border border-am-border bg-am-surface-muted px-3 py-2"
                      >
                        <Stack space={1}>
                          <Text variant="caption" className="font-semibold">
                            {entry.date}
                          </Text>
                          {entry.reason ? (
                            <Text variant="caption" color="muted">
                              {entry.reason}
                            </Text>
                          ) : null}
                        </Stack>
                        <Button
                          type="button"
                          size="sm"
                          variant="tertiary"
                          aria-label={`Remover bloqueio ${entry.date}`}
                          onClick={() => handleRemoveBlockedDate(entry.id)}
                        >
                          <TrashIcon aria-hidden="true" className="size-4 text-am-danger" />
                        </Button>
                      </Inline>
                    ))}
                  </Stack>
                ) : (
                  <Text variant="caption" color="muted">
                    Nenhuma data bloqueada no momento.
                  </Text>
                )}
              </Stack>
            </Stack>
          </Grid>
        </Stack>
      </Box>
    </Region>
  )
}

/**
 * Upcoming bookings management panel with status filtering, inline rescheduling,
 * cancellation with optional reason, and `.ics` export.
 */
export function ScheduledEventsPanel({
  events,
  availableRescheduleSlots = DEFAULT_RESCHEDULE_SLOTS,
  onReschedule,
  onCancel,
  onExportIcs,
  title = 'Agendamentos futuros',
  subtitle = 'Acompanhe reservas confirmadas, reagende horários ou cancele atendimentos.',
  className,
}: ScheduledEventsPanelProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | ScheduledEventStatus>('all')
  const [reschedulingId, setReschedulingId] = useState<string | null>(null)
  const [rescheduleDate, setRescheduleDate] = useState<string | undefined>(undefined)
  const [rescheduleSlot, setRescheduleSlot] = useState<string>(availableRescheduleSlots[0] ?? '09:00')
  const [cancellingId, setCancellingId] = useState<string | null>(null)
  const [cancelReason, setCancelReason] = useState('')

  const filteredEvents = useMemo(() => {
    if (statusFilter === 'all') return events
    return events.filter((item) => item.status === statusFilter)
  }, [events, statusFilter])

  const openReschedule = (item: ScheduledEventItem) => {
    setCancellingId(null)
    setReschedulingId(item.id)
    setRescheduleDate(item.date)
    setRescheduleSlot(item.timeSlot)
  }

  const confirmReschedule = (eventId: string) => {
    if (!rescheduleDate || !rescheduleSlot) return
    onReschedule?.(eventId, rescheduleDate, rescheduleSlot)
    setReschedulingId(null)
  }

  const openCancel = (item: ScheduledEventItem) => {
    setReschedulingId(null)
    setCancellingId(item.id)
    setCancelReason('')
  }

  const confirmCancel = (eventId: string) => {
    onCancel?.(eventId, cancelReason.trim() || undefined)
    setCancellingId(null)
    setCancelReason('')
  }

  return (
    <Region aria-label={title} className={cn('w-full', className)}>
      <Stack space={5}>
        <Inline align="end" wrap className="justify-between gap-4">
          <Stack space={1}>
            <Heading level={2} variant="title-2">
              {title}
            </Heading>
            <Text variant="body" color="muted">
              {subtitle}
            </Text>
          </Stack>

          <Inline space={2} wrap role="group" aria-label="Filtrar agendamentos por status">
            {(
              [
                { value: 'all', label: 'Todos' },
                { value: 'confirmed', label: 'Confirmados' },
                { value: 'rescheduled', label: 'Reagendados' },
                { value: 'cancelled', label: 'Cancelados' },
              ] as const
            ).map((option) => (
              <Button
                key={option.value}
                type="button"
                size="sm"
                variant={statusFilter === option.value ? 'primary' : 'tertiary'}
                aria-pressed={statusFilter === option.value}
                onClick={() => setStatusFilter(option.value)}
              >
                {option.label}
              </Button>
            ))}
          </Inline>
        </Inline>

        {filteredEvents.length === 0 ? (
          <EmptyState
            icon={<CalendarIcon className="size-6" />}
            title="Nenhum agendamento encontrado"
            description="Não há eventos com o status selecionado."
            action={
              statusFilter !== 'all' ? (
                <Button type="button" variant="tertiary" onClick={() => setStatusFilter('all')}>
                  Ver todos os agendamentos
                </Button>
              ) : undefined
            }
          />
        ) : (
          <Stack space={3}>
            {filteredEvents.map((item) => {
              const statusMeta = STATUS_META[item.status]
              const isRescheduling = reschedulingId === item.id
              const isCancelling = cancellingId === item.id

              return (
                <Article
                  key={item.id}
                  padding={5}
                  radius="lg"
                  border
                  background="surface"
                >
                  <Stack space={4}>
                    <Inline align="start" wrap className="justify-between gap-3">
                      <Stack space={1}>
                        <Inline space={2} align="center" wrap>
                          <Heading level={3} variant="title-3">
                            {item.title}
                          </Heading>
                          <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
                          <Badge tone="neutral">{MODALITY_LABELS[item.modality]}</Badge>
                        </Inline>

                        <Inline space={4} wrap>
                          <Inline space={2} align="center">
                            <CalendarIcon aria-hidden="true" className="size-4 text-am-muted" />
                            <Text variant="caption" color="foreground">
                              {item.date} às {item.timeSlot}
                            </Text>
                          </Inline>
                          <Inline space={2} align="center">
                            <ClockIcon aria-hidden="true" className="size-4 text-am-muted" />
                            <Text variant="caption" color="muted">
                              {item.durationMinutes} min
                            </Text>
                          </Inline>
                          <Inline space={2} align="center">
                            <GlobeIcon aria-hidden="true" className="size-4 text-am-muted" />
                            <Text variant="caption" color="muted">
                              {item.timezone}
                            </Text>
                          </Inline>
                        </Inline>
                      </Stack>

                      <Inline space={2} wrap>
                        {onExportIcs ? (
                          <Button
                            type="button"
                            size="sm"
                            variant="tertiary"
                            aria-label={`Exportar .ics de ${item.title}`}
                            onClick={() => onExportIcs(item)}
                          >
                            <DownloadIcon aria-hidden="true" className="size-4" />
                            <Span>.ics</Span>
                          </Button>
                        ) : null}

                        {item.status !== 'cancelled' ? (
                          <>
                            <Button
                              type="button"
                              size="sm"
                              variant="tertiary"
                              onClick={() => openReschedule(item)}
                            >
                              <RefreshCwIcon aria-hidden="true" className="size-4" />
                              <Span>Reagendar</Span>
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="tertiary"
                              onClick={() => openCancel(item)}
                            >
                              <XCircleIcon aria-hidden="true" className="size-4 text-am-danger" />
                              <Span>Cancelar</Span>
                            </Button>
                          </>
                        ) : null}
                      </Inline>
                    </Inline>

                    <Inline space={4} wrap className="border-t border-am-border pt-3">
                      <Inline space={2} align="center">
                        <UserIcon aria-hidden="true" className="size-4 text-am-muted" />
                        <Text variant="caption" color="foreground">
                          {item.attendeeName}
                        </Text>
                      </Inline>
                      <Inline space={2} align="center">
                        <MailIcon aria-hidden="true" className="size-4 text-am-muted" />
                        <Text variant="caption" color="muted">
                          {item.attendeeEmail}
                        </Text>
                      </Inline>
                      <Text variant="caption" color="muted">
                        Local: {item.locationLabel}
                      </Text>
                    </Inline>

                    {item.notes ? (
                      <Text variant="caption" color="muted">
                        Observações: {item.notes}
                      </Text>
                    ) : null}

                    {item.cancellationReason ? (
                      <Alert title="Motivo do cancelamento" tone="danger">
                        {item.cancellationReason}
                      </Alert>
                    ) : null}

                    {isRescheduling ? (
                      <Box padding={4} radius="md" border background="muted">
                        <Stack space={3}>
                          <Text variant="caption" className="font-semibold">
                            Selecionar nova data e horário para {item.attendeeName}
                          </Text>
                          <Grid columns={{ mobile: 1, tablet: 2 }} space={3}>
                            <DatePicker
                              label="Nova data"
                              value={rescheduleDate}
                              onChange={setRescheduleDate}
                            />
                            <Select
                              label="Novo horário"
                              options={availableRescheduleSlots.map((slot) => ({
                                label: slot,
                                value: slot,
                              }))}
                              value={rescheduleSlot}
                              onValueChange={(next) => {
                                if (next) setRescheduleSlot(next)
                              }}
                            />
                          </Grid>
                          <Inline space={2}>
                            <Button
                              type="button"
                              size="sm"
                              variant="primary"
                              onClick={() => confirmReschedule(item.id)}
                            >
                              Confirmar reagendamento
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="tertiary"
                              onClick={() => setReschedulingId(null)}
                            >
                              Voltar
                            </Button>
                          </Inline>
                        </Stack>
                      </Box>
                    ) : null}

                    {isCancelling ? (
                      <Box padding={4} radius="md" border background="muted">
                        <Stack space={3}>
                          <Input
                            label="Motivo do cancelamento (opcional)"
                            placeholder="Ex.: Conflito de agenda"
                            value={cancelReason}
                            onChange={(event) => setCancelReason(event.target.value)}
                          />
                          <Inline space={2}>
                            <Button
                              type="button"
                              size="sm"
                              variant="danger"
                              onClick={() => confirmCancel(item.id)}
                            >
                              Confirmar cancelamento
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="tertiary"
                              onClick={() => setCancellingId(null)}
                            >
                              Manter agendamento
                            </Button>
                          </Inline>
                        </Stack>
                      </Box>
                    ) : null}
                  </Stack>
                </Article>
              )
            })}
          </Stack>
        )}
      </Stack>
    </Region>
  )
}
