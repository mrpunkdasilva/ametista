import { useMemo, useState } from 'react'
import { Alert } from '../../components/alert/alert'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { DatePicker } from '../../components/date-picker/date-picker'
import { EmptyState } from '../../components/empty-state/empty-state'
import {
  CalendarIcon,
  CheckCircleIcon,
  CheckIcon,
  ClockIcon,
  CopyIcon,
  DownloadIcon,
  GlobeIcon,
  LinkIcon,
  MapPinIcon,
  PhoneIcon,
  UserIcon,
  VideoIcon,
} from '../../components/icon'
import { Input } from '../../components/input/input'
import { Select, type SelectOption } from '../../components/select/select'
import { Textarea } from '../../components/textarea/textarea'
import { cn } from '../../lib/cn'
import { Article, Box, Grid, Heading, Inline, Region, Span, Stack, Text } from '../../primitives'

export type BookingModality = 'online' | 'in-person' | 'phone'

export interface BookingEventType {
  id: string
  slug: string
  title: string
  description: string
  durationMinutes: number
  modality: BookingModality
  locationLabel: string
  hostName: string
  hostRole?: string
  price?: number
  bufferAfterMinutes?: number
}

export interface IntakeQuestion {
  id: string
  label: string
  type: 'text' | 'textarea' | 'select'
  required?: boolean
  placeholder?: string
  options?: readonly SelectOption[]
}

export interface BookingSubmission {
  eventType: BookingEventType
  date: string
  timeSlot: string
  timezone: string
  attendeeName: string
  attendeeEmail: string
  notes?: string
  intakeAnswers: Record<string, string>
}

export interface BookingEventTypesProps {
  eventTypes: readonly BookingEventType[]
  selectedEventTypeId?: string
  onSelectEventType?: (eventType: BookingEventType) => void
  onCopyLink?: (url: string, eventType: BookingEventType) => void
  baseBookingUrl?: string
  title?: string
  subtitle?: string
  className?: string
}

export interface PublicBookingSchedulerProps {
  eventType: BookingEventType
  availableTimeSlots?: readonly string[]
  slotsByDate?: Readonly<Record<string, readonly string[]>>
  blockedDates?: readonly string[]
  timezoneOptions?: readonly SelectOption[]
  defaultTimezone?: string
  defaultDate?: string
  minDate?: string
  intakeQuestions?: readonly IntakeQuestion[]
  onSubmit?: (submission: BookingSubmission) => void
  onExportIcs?: (icsContent: string, submission: BookingSubmission) => void
  className?: string
}

const MODALITY_META: Record<
  BookingModality,
  { label: string; tone: 'primary' | 'success' | 'neutral' }
> = {
  online: { label: 'Online', tone: 'primary' },
  'in-person': { label: 'Presencial', tone: 'success' },
  phone: { label: 'Telefone', tone: 'neutral' },
}

const DEFAULT_TIMEZONES: readonly SelectOption[] = [
  { label: 'América/São Paulo (BRT, UTC-3)', value: 'America/Sao_Paulo' },
  { label: 'América/Nova York (EDT, UTC-4)', value: 'America/New_York' },
  { label: 'Europa/Lisboa (WEST, UTC+1)', value: 'Europe/Lisbon' },
  { label: 'Europa/Londres (BST, UTC+1)', value: 'Europe/London' },
  { label: 'UTC (Tempo Universal Coordenado)', value: 'UTC' },
]

const DEFAULT_TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '11:00',
  '14:00',
  '15:00',
  '16:30',
  '17:00',
]

function formatDurationLabel(minutes: number): string {
  if (minutes < 60) return `${minutes} min`
  const hours = Math.floor(minutes / 60)
  const remainder = minutes % 60
  return remainder === 0 ? `${hours} h` : `${hours} h ${remainder} min`
}

function formatPriceLabel(price?: number): string {
  if (!price) return 'Gratuito'
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(price)
}

function ModalityIcon({ modality }: { modality: BookingModality }) {
  if (modality === 'online') {
    return <VideoIcon aria-hidden="true" className="size-4 text-am-primary" />
  }
  if (modality === 'in-person') {
    return <MapPinIcon aria-hidden="true" className="size-4 text-am-success" />
  }
  return <PhoneIcon aria-hidden="true" className="size-4 text-am-muted" />
}

/**
 * Builds a shareable public booking URL for an event type slug.
 */
export function buildBookingShareUrl(baseUrl: string, slug: string): string {
  const normalizedBase = baseUrl.replace(/\/+$/, '')
  const normalizedSlug = slug.replace(/^\/+/, '')
  return `${normalizedBase}/${normalizedSlug}`
}

/**
 * Generates an iCalendar (.ics) payload for a confirmed public booking.
 */
export function buildSchedulingBookingIcs(submission: BookingSubmission): string {
  const compactDate = submission.date.replace(/-/g, '')
  const [hoursStr = '09', minutesStr = '00'] = submission.timeSlot.split(':')
  const startMinutes = Number(hoursStr) * 60 + Number(minutesStr)
  const endMinutes = startMinutes + submission.eventType.durationMinutes
  const endHour = String(Math.floor(endMinutes / 60) % 24).padStart(2, '0')
  const endMin = String(endMinutes % 60).padStart(2, '0')

  const startStamp = `${compactDate}T${hoursStr.padStart(2, '0')}${minutesStr.padStart(2, '0')}00`
  const endStamp = `${compactDate}T${endHour}${endMin}00`

  const answersSummary = Object.entries(submission.intakeAnswers)
    .filter(([, value]) => Boolean(value.trim()))
    .map(([key, value]) => `${key}: ${value}`)
    .join(' | ')

  const descriptionParts = [
    `Host: ${submission.eventType.hostName}`,
    `Convidado: ${submission.attendeeName} (${submission.attendeeEmail})`,
    `Fuso horário: ${submission.timezone}`,
    answersSummary ? `Respostas: ${answersSummary}` : '',
    submission.notes ? `Observações: ${submission.notes}` : '',
  ].filter(Boolean)

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Ametista Scheduling//BookingLink//PT-BR',
    'BEGIN:VEVENT',
    `UID:scheduling-${submission.eventType.slug}-${compactDate}-${hoursStr}${minutesStr}@ametista.local`,
    `DTSTART:${startStamp}`,
    `DTEND:${endStamp}`,
    `SUMMARY:${submission.eventType.title} — ${submission.attendeeName}`,
    `DESCRIPTION:${descriptionParts.join(' | ')}`,
    `LOCATION:${submission.eventType.locationLabel}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
}

/**
 * Displays bookable event types (15 min, 30 min, 60 min — online/in-person/phone)
 * with modality filtering and one-click shareable link copying.
 */
export function BookingEventTypes({
  eventTypes,
  selectedEventTypeId,
  onSelectEventType,
  onCopyLink,
  baseBookingUrl = 'https://cal.ametista.app/agenda',
  title = 'Tipos de atendimento',
  subtitle = 'Escolha a duração e o formato ideal para reservar um horário.',
  className,
}: BookingEventTypesProps) {
  const [modalityFilter, setModalityFilter] = useState<'all' | BookingModality>('all')
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const filtered = useMemo(() => {
    if (modalityFilter === 'all') return eventTypes
    return eventTypes.filter((item) => item.modality === modalityFilter)
  }, [eventTypes, modalityFilter])

  const handleCopy = (item: BookingEventType) => {
    const url = buildBookingShareUrl(baseBookingUrl, item.slug)
    setCopiedId(item.id)
    onCopyLink?.(url, item)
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

          <Inline space={2} wrap role="group" aria-label="Filtrar por modalidade">
            {(
              [
                { value: 'all', label: 'Todos' },
                { value: 'online', label: 'Online' },
                { value: 'in-person', label: 'Presencial' },
                { value: 'phone', label: 'Telefone' },
              ] as const
            ).map((option) => (
              <Button
                key={option.value}
                type="button"
                size="sm"
                variant={modalityFilter === option.value ? 'primary' : 'tertiary'}
                aria-pressed={modalityFilter === option.value}
                onClick={() => setModalityFilter(option.value)}
              >
                {option.label}
              </Button>
            ))}
          </Inline>
        </Inline>

        {filtered.length === 0 ? (
          <EmptyState
            icon={<CalendarIcon className="size-6" />}
            title="Nenhum tipo de atendimento encontrado"
            description="Altere o filtro de modalidade para visualizar outros links de reserva."
            action={
              <Button type="button" variant="tertiary" onClick={() => setModalityFilter('all')}>
                Mostrar todos
              </Button>
            }
          />
        ) : (
          <Grid columns={{ mobile: 1, tablet: 2, desktop: 3 }} space={4}>
            {filtered.map((item) => {
              const isSelected = selectedEventTypeId === item.id
              const modalityMeta = MODALITY_META[item.modality]
              const isCopied = copiedId === item.id
              const shareUrl = buildBookingShareUrl(baseBookingUrl, item.slug)

              return (
                <Article
                  key={item.id}
                  padding={5}
                  radius="lg"
                  border
                  background="surface"
                  className={cn(
                    'flex flex-col justify-between gap-4 transition-colors',
                    isSelected && 'border-am-primary ring-2 ring-am-primary/20',
                  )}
                >
                  <Stack space={3}>
                    <Inline align="center" wrap className="justify-between">
                      <Inline space={2} align="center">
                        <Badge tone={modalityMeta.tone}>{modalityMeta.label}</Badge>
                        <Badge tone="neutral">{formatDurationLabel(item.durationMinutes)}</Badge>
                      </Inline>
                      <Text variant="caption" color="foreground" className="font-semibold">
                        {formatPriceLabel(item.price)}
                      </Text>
                    </Inline>

                    <Stack space={1}>
                      <Heading level={3} variant="title-3">
                        {item.title}
                      </Heading>
                      <Text variant="body" color="muted">
                        {item.description}
                      </Text>
                    </Stack>

                    <Stack space={2}>
                      <Inline space={2} align="center">
                        <ModalityIcon modality={item.modality} />
                        <Text variant="caption" color="muted">
                          {item.locationLabel}
                        </Text>
                      </Inline>
                      <Inline space={2} align="center">
                        <UserIcon aria-hidden="true" className="size-4 text-am-muted" />
                        <Text variant="caption" color="muted">
                          {item.hostName}
                          {item.hostRole ? ` • ${item.hostRole}` : ''}
                        </Text>
                      </Inline>
                      <Inline space={2} align="center">
                        <LinkIcon aria-hidden="true" className="size-4 text-am-muted" />
                        <Span className="truncate text-xs text-am-muted">{shareUrl}</Span>
                      </Inline>
                    </Stack>
                  </Stack>

                  <Inline space={2} wrap className="border-t border-am-border pt-3">
                    <Button
                      type="button"
                      size="sm"
                      variant={isSelected ? 'secondary' : 'primary'}
                      onClick={() => onSelectEventType?.(item)}
                      className="flex-1"
                    >
                      {isSelected ? 'Selecionado' : 'Agendar horário'}
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="tertiary"
                      aria-label={`Copiar link de ${item.title}`}
                      onClick={() => handleCopy(item)}
                    >
                      {isCopied ? (
                        <CheckIcon aria-hidden="true" className="size-4 text-am-success" />
                      ) : (
                        <CopyIcon aria-hidden="true" className="size-4" />
                      )}
                      <Span>{isCopied ? 'Copiado' : 'Copiar link'}</Span>
                    </Button>
                  </Inline>
                </Article>
              )
            })}
          </Grid>
        )}
      </Stack>
    </Region>
  )
}

/**
 * Cal.com / Calendly-style public booking scheduler with `DatePicker`, timezone selector,
 * time slot grid, custom intake questions, `.ics` export, and booking confirmation.
 */
export function PublicBookingScheduler({
  eventType,
  availableTimeSlots = DEFAULT_TIME_SLOTS,
  slotsByDate,
  blockedDates = [],
  timezoneOptions = DEFAULT_TIMEZONES,
  defaultTimezone = 'America/Sao_Paulo',
  defaultDate = '2026-05-18',
  minDate,
  intakeQuestions = [],
  onSubmit,
  onExportIcs,
  className,
}: PublicBookingSchedulerProps) {
  const [selectedDate, setSelectedDate] = useState<string | undefined>(defaultDate)
  const [timezone, setTimezone] = useState<string>(defaultTimezone)
  const [selectedSlot, setSelectedSlot] = useState<string>('')
  const [attendeeName, setAttendeeName] = useState('')
  const [attendeeEmail, setAttendeeEmail] = useState('')
  const [notes, setNotes] = useState('')
  const [intakeAnswers, setIntakeAnswers] = useState<Record<string, string>>({})
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [confirmedSubmission, setConfirmedSubmission] = useState<BookingSubmission | null>(null)

  const isDateBlocked = Boolean(selectedDate && blockedDates.includes(selectedDate))

  const slotsForSelectedDate = useMemo(() => {
    if (!selectedDate || isDateBlocked) return []
    if (slotsByDate && slotsByDate[selectedDate]) {
      return slotsByDate[selectedDate]
    }
    return availableTimeSlots
  }, [availableTimeSlots, isDateBlocked, selectedDate, slotsByDate])

  const handleDateChange = (nextDate: string | undefined) => {
    setSelectedDate(nextDate)
    setSelectedSlot('')
    setErrorMessage(null)
  }

  const handleAnswerChange = (questionId: string, value: string) => {
    setIntakeAnswers((prev) => ({ ...prev, [questionId]: value }))
  }

  const handleSubmit = () => {
    if (!selectedDate || isDateBlocked) {
      setErrorMessage('Selecione uma data disponível no calendário.')
      return
    }
    if (!selectedSlot) {
      setErrorMessage('Escolha um horário disponível para continuar.')
      return
    }
    if (!attendeeName.trim()) {
      setErrorMessage('Informe seu nome completo.')
      return
    }
    if (!attendeeEmail.trim() || !attendeeEmail.includes('@')) {
      setErrorMessage('Informe um e-mail válido para receber o convite.')
      return
    }

    for (const question of intakeQuestions) {
      if (question.required && !intakeAnswers[question.id]?.trim()) {
        setErrorMessage(`Responda a pergunta obrigatória: "${question.label}".`)
        return
      }
    }

    setErrorMessage(null)

    const submission: BookingSubmission = {
      eventType,
      date: selectedDate,
      timeSlot: selectedSlot,
      timezone,
      attendeeName: attendeeName.trim(),
      attendeeEmail: attendeeEmail.trim(),
      notes: notes.trim() || undefined,
      intakeAnswers,
    }

    setConfirmedSubmission(submission)
    onSubmit?.(submission)
  }

  const handleExportIcs = () => {
    if (!confirmedSubmission) return
    const ics = buildSchedulingBookingIcs(confirmedSubmission)
    onExportIcs?.(ics, confirmedSubmission)
  }

  const handleReset = () => {
    setConfirmedSubmission(null)
    setSelectedSlot('')
    setErrorMessage(null)
  }

  if (confirmedSubmission) {
    return (
      <Region aria-label="Confirmação de agendamento" className={cn('w-full', className)}>
        <Box
          padding={6}
          radius="lg"
          border
          background="surface"
          className="mx-auto max-w-2xl"
        >
          <Stack space={5}>
            <Inline space={3} align="center">
              <Box
                padding={3}
                radius="full"
                background="muted"
                className="text-am-success"
              >
                <CheckCircleIcon aria-hidden="true" className="size-6" />
              </Box>
              <Stack space={1}>
                <Heading level={2} variant="title-2">
                  Agendamento confirmado
                </Heading>
                <Text variant="body" color="muted">
                  Convite enviado para {confirmedSubmission.attendeeEmail}.
                </Text>
              </Stack>
            </Inline>

            <Box padding={4} radius="md" border background="muted">
              <Stack space={2}>
                <Text variant="body" className="font-semibold">
                  {confirmedSubmission.eventType.title}
                </Text>
                <Inline space={4} wrap>
                  <Inline space={2} align="center">
                    <CalendarIcon aria-hidden="true" className="size-4 text-am-muted" />
                    <Text variant="caption" color="foreground">
                      {confirmedSubmission.date} às {confirmedSubmission.timeSlot}
                    </Text>
                  </Inline>
                  <Inline space={2} align="center">
                    <ClockIcon aria-hidden="true" className="size-4 text-am-muted" />
                    <Text variant="caption" color="foreground">
                      {formatDurationLabel(confirmedSubmission.eventType.durationMinutes)}
                    </Text>
                  </Inline>
                  <Inline space={2} align="center">
                    <GlobeIcon aria-hidden="true" className="size-4 text-am-muted" />
                    <Text variant="caption" color="foreground">
                      {confirmedSubmission.timezone}
                    </Text>
                  </Inline>
                </Inline>
                <Inline space={2} align="center">
                  <ModalityIcon modality={confirmedSubmission.eventType.modality} />
                  <Text variant="caption" color="muted">
                    {confirmedSubmission.eventType.locationLabel} • Host:{' '}
                    {confirmedSubmission.eventType.hostName}
                  </Text>
                </Inline>
              </Stack>
            </Box>

            <Inline space={3} wrap>
              <Button type="button" variant="primary" onClick={handleExportIcs}>
                <DownloadIcon aria-hidden="true" className="size-4" />
                <Span>Exportar .ics</Span>
              </Button>
              <Button type="button" variant="tertiary" onClick={handleReset}>
                Agendar outro horário
              </Button>
            </Inline>
          </Stack>
        </Box>
      </Region>
    )
  }

  return (
    <Region aria-label={`Agendar ${eventType.title}`} className={cn('w-full', className)}>
      <Box padding={6} radius="lg" border background="surface">
        <Grid columns={{ mobile: 1, desktop: 3 }} space={6}>
          {/* Left column: Event summary & timezone */}
          <Stack space={4} className="border-b border-am-border pb-4 lg:border-r lg:border-b-0 lg:pr-6 lg:pb-0">
            <Stack space={2}>
              <Text variant="caption" color="muted" className="font-semibold">
                {eventType.hostName}
                {eventType.hostRole ? ` • ${eventType.hostRole}` : ''}
              </Text>
              <Heading level={2} variant="title-2">
                {eventType.title}
              </Heading>
              <Text variant="body" color="muted">
                {eventType.description}
              </Text>
            </Stack>

            <Stack space={2}>
              <Inline space={2} align="center">
                <ClockIcon aria-hidden="true" className="size-4 text-am-muted" />
                <Text variant="caption" color="foreground">
                  {formatDurationLabel(eventType.durationMinutes)}
                </Text>
              </Inline>
              <Inline space={2} align="center">
                <ModalityIcon modality={eventType.modality} />
                <Text variant="caption" color="foreground">
                  {eventType.locationLabel}
                </Text>
              </Inline>
              <Inline space={2} align="center">
                <Badge tone={MODALITY_META[eventType.modality].tone}>
                  {MODALITY_META[eventType.modality].label}
                </Badge>
                <Badge tone="neutral">{formatPriceLabel(eventType.price)}</Badge>
              </Inline>
            </Stack>

            <Select
              label="Fuso horário"
              options={timezoneOptions}
              value={timezone}
              onValueChange={(next) => {
                if (next) setTimezone(next)
              }}
            />
          </Stack>

          {/* Middle column: Date & time slot selection */}
          <Stack space={4}>
            <Heading level={3} variant="title-3">
              1. Data e horário
            </Heading>

            <DatePicker
              label="Data do atendimento"
              value={selectedDate}
              onChange={handleDateChange}
              minDate={minDate}
              required
            />

            {isDateBlocked ? (
              <Alert title="Data indisponível" tone="warning">
                Esta data está bloqueada na agenda. Escolha outro dia no calendário.
              </Alert>
            ) : (
              <Stack space={2}>
                <Inline align="center" className="justify-between">
                  <Text variant="caption" color="foreground" className="font-semibold">
                    Horários disponíveis ({timezone})
                  </Text>
                  <Text variant="caption" color="muted">
                    {slotsForSelectedDate.length} opções
                  </Text>
                </Inline>

                {slotsForSelectedDate.length === 0 ? (
                  <Alert title="Sem horários nesta data" tone="info">
                    Não há horários livres para este dia. Tente outra data.
                  </Alert>
                ) : (
                  <Grid columns={{ mobile: 2, tablet: 3 }} space={2} role="group" aria-label="Horários disponíveis">
                    {slotsForSelectedDate.map((slot) => {
                      const isPressed = selectedSlot === slot
                      return (
                        <Button
                          key={slot}
                          type="button"
                          size="sm"
                          variant={isPressed ? 'primary' : 'tertiary'}
                          aria-pressed={isPressed}
                          onClick={() => {
                            setSelectedSlot(slot)
                            setErrorMessage(null)
                          }}
                        >
                          {slot}
                        </Button>
                      )
                    })}
                  </Grid>
                )}
              </Stack>
            )}
          </Stack>

          {/* Right column: Attendee details & custom intake questions */}
          <Stack space={4}>
            <Heading level={3} variant="title-3">
              2. Seus dados e qualificação
            </Heading>

            {errorMessage ? (
              <Alert title="Verifique os dados" tone="danger">
                {errorMessage}
              </Alert>
            ) : null}

            <Input
              label="Nome completo"
              placeholder="Ex.: Ana Clara Mendes"
              value={attendeeName}
              onChange={(event) => setAttendeeName(event.target.value)}
              required
            />

            <Input
              label="E-mail"
              type="email"
              placeholder="ana@empresa.com"
              value={attendeeEmail}
              onChange={(event) => setAttendeeEmail(event.target.value)}
              required
            />

            {intakeQuestions.map((question) => {
              const answerValue = intakeAnswers[question.id] ?? ''

              if (question.type === 'select' && question.options) {
                return (
                  <Select
                    key={question.id}
                    label={question.label}
                    options={question.options}
                    value={answerValue || null}
                    onValueChange={(next) => handleAnswerChange(question.id, next ?? '')}
                    placeholder={question.placeholder ?? 'Selecione uma opção'}
                    required={question.required}
                  />
                )
              }

              if (question.type === 'textarea') {
                return (
                  <Textarea
                    key={question.id}
                    label={question.label}
                    placeholder={question.placeholder}
                    value={answerValue}
                    onChange={(event) => handleAnswerChange(question.id, event.target.value)}
                    required={question.required}
                    rows={3}
                  />
                )
              }

              return (
                <Input
                  key={question.id}
                  label={question.label}
                  placeholder={question.placeholder}
                  value={answerValue}
                  onChange={(event) => handleAnswerChange(question.id, event.target.value)}
                  required={question.required}
                />
              )
            })}

            <Textarea
              label="Observações adicionais"
              placeholder="Compartilhe contexto ou pauta da reunião (opcional)"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              rows={2}
            />

            <Button type="button" variant="primary" onClick={handleSubmit}>
              Confirmar agendamento
            </Button>
          </Stack>
        </Grid>
      </Box>
    </Region>
  )
}
