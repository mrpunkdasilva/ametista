import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import {
  buildBookingLinkUrl,
  formatBookingDuration,
  formatBookingPrice,
  SchedulingDomain,
} from '../../domains/scheduling'
import { expectNoA11yViolations } from '../../tests/a11y'
import {
  AvailabilityRulesEditor,
  BookingEventTypes,
  buildSchedulingBookingIcs,
  PublicBookingScheduler,
  ScheduledEventsPanel,
  type BookingEventType,
  type IntakeQuestion,
  type ScheduledEventItem,
} from './index'

const eventTypes: BookingEventType[] = [
  {
    id: 'evt-15',
    slug: '15min-intro',
    title: 'Conversa Rápida',
    description: 'Alinhamento de 15 minutos.',
    durationMinutes: 15,
    modality: 'online',
    locationLabel: 'Google Meet',
    hostName: 'Lucas Ferraz',
  },
  {
    id: 'evt-60',
    slug: '60min-strategy',
    title: 'Sessão Estratégica',
    description: 'Workshop presencial de 60 minutos.',
    durationMinutes: 60,
    modality: 'in-person',
    locationLabel: 'Escritório Paulista',
    hostName: 'Marina Costa',
    price: 350,
  },
]

const intakeQuestions: IntakeQuestion[] = [
  {
    id: 'company',
    label: 'Empresa',
    type: 'text',
    required: true,
    placeholder: 'Nome da empresa',
  },
  {
    id: 'topic',
    label: 'Pauta principal',
    type: 'textarea',
    required: true,
    placeholder: 'Descreva o objetivo',
  },
]

const scheduledEvents: ScheduledEventItem[] = [
  {
    id: 'sch-1',
    title: 'Reunião de Descoberta',
    attendeeName: 'Ana Clara',
    attendeeEmail: 'ana@acme.com',
    date: '2026-05-20',
    timeSlot: '10:00',
    durationMinutes: 30,
    timezone: 'America/Sao_Paulo',
    modality: 'online',
    locationLabel: 'Google Meet',
    status: 'confirmed',
  },
  {
    id: 'sch-2',
    title: 'Sessão Estratégica',
    attendeeName: 'Roberto Teixeira',
    attendeeEmail: 'roberto@alfa.io',
    date: '2026-05-22',
    timeSlot: '15:00',
    durationMinutes: 60,
    timezone: 'America/Sao_Paulo',
    modality: 'in-person',
    locationLabel: 'Escritório Paulista',
    status: 'cancelled',
    cancellationReason: 'Conflito de agenda',
  },
]

describe('Scheduling Section & Domain', () => {
  it('filters event types by modality, selects an event, and copies its booking link', async () => {
    const user = userEvent.setup()
    const onSelectEventType = vi.fn()
    const onCopyLink = vi.fn()

    const { container } = render(
      <BookingEventTypes
        eventTypes={eventTypes}
        onSelectEventType={onSelectEventType}
        onCopyLink={onCopyLink}
      />,
    )

    expect(screen.getByText('Conversa Rápida')).toBeInTheDocument()
    expect(screen.getByText('Sessão Estratégica')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Presencial' }))
    expect(screen.queryByText('Conversa Rápida')).not.toBeInTheDocument()
    expect(screen.getByText('Sessão Estratégica')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Copiar link de Sessão Estratégica' }))
    expect(onCopyLink).toHaveBeenCalledWith(
      'https://cal.ametista.app/agenda/60min-strategy',
      eventTypes[1],
    )
    expect(screen.getByText('Copiado')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Agendar horário' }))
    expect(onSelectEventType).toHaveBeenCalledWith(eventTypes[1])

    await expectNoA11yViolations(container)
  })

  it('completes public booking with slot selection, intake questions, confirmation, and .ics export', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    const onExportIcs = vi.fn()

    const { container } = render(
      <PublicBookingScheduler
        eventType={eventTypes[0]}
        intakeQuestions={intakeQuestions}
        onSubmit={onSubmit}
        onExportIcs={onExportIcs}
      />,
    )

    await user.click(screen.getByRole('button', { name: '14:00' }))
    await user.type(screen.getByLabelText(/Nome completo/i), 'Carlos Eduardo')
    await user.type(screen.getByLabelText(/E-mail/i), 'carlos@empresa.com')
    await user.type(screen.getByLabelText(/Empresa/i), 'Opala Corp')
    await user.type(screen.getByLabelText(/Pauta principal/i), 'Integração de agenda')

    await user.click(screen.getByRole('button', { name: 'Confirmar agendamento' }))

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        date: '2026-05-18',
        timeSlot: '14:00',
        timezone: 'America/Sao_Paulo',
        attendeeName: 'Carlos Eduardo',
        attendeeEmail: 'carlos@empresa.com',
        intakeAnswers: {
          company: 'Opala Corp',
          topic: 'Integração de agenda',
        },
      }),
    )

    expect(screen.getByText('Agendamento confirmado')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Exportar .ics' }))
    expect(onExportIcs).toHaveBeenCalledTimes(1)
    expect(onExportIcs.mock.calls[0]?.[0]).toContain('BEGIN:VCALENDAR')

    await expectNoA11yViolations(container)
  })

  it('edits weekly availability, removes a blocked date, and saves rules', async () => {
    const user = userEvent.setup()
    const onSave = vi.fn()

    const { container } = render(
      <AvailabilityRulesEditor
        initialRules={{
          blockedDates: [{ id: 'b1', date: '2026-06-04', reason: 'Feriado' }],
        }}
        onSave={onSave}
      />,
    )

    await user.click(screen.getByRole('switch', { name: 'Sábado' }))
    expect(screen.getByLabelText('Início (Sábado)')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Remover bloqueio 2026-06-04' }))
    expect(screen.queryByText('Feriado')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Salvar disponibilidade' }))
    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({
        timezone: 'America/Sao_Paulo',
        blockedDates: [],
      }),
    )
    expect(screen.getByText('Disponibilidade atualizada')).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('filters scheduled events, reschedules, and cancels a booking', async () => {
    const user = userEvent.setup()
    const onReschedule = vi.fn()
    const onCancel = vi.fn()

    const { container } = render(
      <ScheduledEventsPanel
        events={scheduledEvents}
        onReschedule={onReschedule}
        onCancel={onCancel}
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Cancelados' }))
    expect(screen.getByText('Sessão Estratégica')).toBeInTheDocument()
    expect(screen.queryByText('Reunião de Descoberta')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Todos' }))
    await user.click(screen.getByRole('button', { name: 'Reagendar' }))
    await user.click(screen.getByRole('button', { name: 'Confirmar reagendamento' }))
    expect(onReschedule).toHaveBeenCalledWith('sch-1', '2026-05-20', '10:00')

    await user.click(screen.getByRole('button', { name: 'Cancelar' }))
    await user.type(screen.getByLabelText(/Motivo do cancelamento/i), 'Mudança de plano')
    await user.click(screen.getByRole('button', { name: 'Confirmar cancelamento' }))
    expect(onCancel).toHaveBeenCalledWith('sch-1', 'Mudança de plano')

    await expectNoA11yViolations(container)
  })

  it('exposes SchedulingDomain helpers and .ics builder', () => {
    expect(formatBookingDuration(15)).toBe('15 min')
    expect(formatBookingDuration(60)).toBe('1 h')
    expect(formatBookingDuration(90)).toBe('1 h 30 min')
    expect(formatBookingPrice(undefined)).toBe('Gratuito')
    expect(formatBookingPrice(350)).toContain('350,00')
    expect(buildBookingLinkUrl('https://cal.ametista.app/', '/30min')).toBe(
      'https://cal.ametista.app/30min',
    )
    expect(SchedulingDomain.bookingModalityMeta.online.label).toBe('Online')

    const ics = buildSchedulingBookingIcs({
      eventType: eventTypes[0],
      date: '2026-05-18',
      timeSlot: '14:00',
      timezone: 'America/Sao_Paulo',
      attendeeName: 'Carlos Eduardo',
      attendeeEmail: 'carlos@empresa.com',
      intakeAnswers: {},
    })
    expect(ics).toContain('DTSTART:20260518T140000')
    expect(ics).toContain('DTEND:20260518T141500')
    expect(ics).toContain('LOCATION:Google Meet')
  })
})
