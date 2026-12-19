import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Stack } from '../../primitives'
import {
  AvailabilityRulesEditor,
  BookingEventTypes,
  PublicBookingScheduler,
  ScheduledEventsPanel,
  type BookingEventType,
  type IntakeQuestion,
  type ScheduledEventItem,
} from './index'

const meta: Meta = {
  title: 'Solutions/Scheduling/Scheduling Suite',
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'General scheduling and public booking links suite: `BookingEventTypes`, `PublicBookingScheduler`, `AvailabilityRulesEditor`, and `ScheduledEventsPanel`.',
      },
    },
  },
}

export default meta

type Story = StoryObj

const sampleEventTypes: BookingEventType[] = [
  {
    id: 'evt-15',
    slug: '15min-intro',
    title: 'Conversa Rápida de Alinhamento',
    description: 'Bate-papo objetivo de 15 minutos para dúvidas rápidas ou apresentação inicial.',
    durationMinutes: 15,
    modality: 'online',
    locationLabel: 'Google Meet',
    hostName: 'Lucas Ferraz',
    hostRole: 'Product Specialist',
  },
  {
    id: 'evt-30',
    slug: '30min-discovery',
    title: 'Reunião de Descoberta',
    description: 'Mapeamento de necessidades, escopo técnico e próximos passos do projeto.',
    durationMinutes: 30,
    modality: 'online',
    locationLabel: 'Zoom Video',
    hostName: 'Lucas Ferraz',
    hostRole: 'Product Specialist',
  },
  {
    id: 'evt-60',
    slug: '60min-strategy',
    title: 'Sessão Estratégica Presencial',
    description: 'Workshop de 60 minutos para revisão de arquitetura e roadmap trimestral.',
    durationMinutes: 60,
    modality: 'in-person',
    locationLabel: 'Escritório Paulista — Sala 4B',
    hostName: 'Marina Costa',
    hostRole: 'Principal Consultant',
    price: 350,
  },
]

const sampleIntakeQuestions: IntakeQuestion[] = [
  {
    id: 'companySize',
    label: 'Tamanho da equipe',
    type: 'select',
    required: true,
    options: [
      { label: '1 a 10 pessoas', value: '1-10' },
      { label: '11 a 50 pessoas', value: '11-50' },
      { label: 'Mais de 50 pessoas', value: '50+' },
    ],
  },
  {
    id: 'goal',
    label: 'Principal objetivo da reunião',
    type: 'textarea',
    required: true,
    placeholder: 'Conte brevemente o que gostaria de resolver',
  },
]

const sampleScheduledEvents: ScheduledEventItem[] = [
  {
    id: 'sch-1',
    title: 'Reunião de Descoberta (30 min)',
    attendeeName: 'Ana Clara Mendes',
    attendeeEmail: 'ana.mendes@acme.com.br',
    date: '2026-05-20',
    timeSlot: '10:00',
    durationMinutes: 30,
    timezone: 'America/Sao_Paulo',
    modality: 'online',
    locationLabel: 'Google Meet',
    status: 'confirmed',
    notes: 'Interesse em automação de agenda.',
  },
  {
    id: 'sch-2',
    title: 'Sessão Estratégica Presencial (60 min)',
    attendeeName: 'Roberto Teixeira',
    attendeeEmail: 'roberto@grupoalfa.io',
    date: '2026-05-22',
    timeSlot: '15:00',
    durationMinutes: 60,
    timezone: 'America/Sao_Paulo',
    modality: 'in-person',
    locationLabel: 'Escritório Paulista — Sala 4B',
    status: 'rescheduled',
  },
  {
    id: 'sch-3',
    title: 'Conversa Rápida de Alinhamento (15 min)',
    attendeeName: 'Juliana Prado',
    attendeeEmail: 'juliana@studio.dev',
    date: '2026-05-19',
    timeSlot: '09:30',
    durationMinutes: 15,
    timezone: 'Europe/Lisbon',
    modality: 'phone',
    locationLabel: 'Ligação telefônica',
    status: 'cancelled',
    cancellationReason: 'Conflito de horário com viagem.',
  },
]

function EventTypesAndSchedulerDemo() {
  const [selected, setSelected] = useState<BookingEventType>(sampleEventTypes[1])

  return (
    <Stack space={6}>
      <BookingEventTypes
        eventTypes={sampleEventTypes}
        selectedEventTypeId={selected.id}
        onSelectEventType={setSelected}
      />
      <PublicBookingScheduler
        eventType={selected}
        intakeQuestions={sampleIntakeQuestions}
        blockedDates={['2026-05-25']}
      />
    </Stack>
  )
}

export const EventTypesAndScheduler: Story = {
  name: 'BookingEventTypes & PublicBookingScheduler',
  render: () => <EventTypesAndSchedulerDemo />,
}

export const PublicBookingFlow: Story = {
  name: 'PublicBookingScheduler',
  render: () => (
    <PublicBookingScheduler
      eventType={sampleEventTypes[1]}
      intakeQuestions={sampleIntakeQuestions}
      blockedDates={['2026-05-25']}
    />
  ),
}

export const AvailabilityEditor: Story = {
  name: 'AvailabilityRulesEditor',
  render: () => (
    <AvailabilityRulesEditor
      initialRules={{
        blockedDates: [{ id: 'b1', date: '2026-06-04', reason: 'Corpus Christi' }],
      }}
    />
  ),
}

function ScheduledEventsDemo() {
  const [events, setEvents] = useState<ScheduledEventItem[]>(sampleScheduledEvents)

  return (
    <ScheduledEventsPanel
      events={events}
      onReschedule={(id, newDate, newTimeSlot) =>
        setEvents((prev) =>
          prev.map((item) =>
            item.id === id
              ? { ...item, date: newDate, timeSlot: newTimeSlot, status: 'rescheduled' }
              : item,
          ),
        )
      }
      onCancel={(id, reason) =>
        setEvents((prev) =>
          prev.map((item) =>
            item.id === id
              ? { ...item, status: 'cancelled', cancellationReason: reason }
              : item,
          ),
        )
      }
      onExportIcs={() => undefined}
    />
  )
}

export const ScheduledEvents: Story = {
  name: 'ScheduledEventsPanel',
  render: () => <ScheduledEventsDemo />,
}
