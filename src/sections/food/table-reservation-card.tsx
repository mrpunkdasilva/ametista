import { CalendarCheck, Clock, MapPin, Users } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card } from '../../components/card/card'
import { DatePicker } from '../../components/date-picker/date-picker'
import { RadioGroup } from '../../components/radio-group/radio-group'
import { Select } from '../../components/select/select'
import { Textarea } from '../../components/textarea/textarea'
import { cn } from '../../lib/cn'
import { Box, Heading, Inline, List, ListItem, Region, Span, Stack, Text } from '../../primitives'

export type SeatingArea = 'Salão interno' | 'Varanda' | 'Área externa'

export interface TableReservationData {
  /** Selected reservation date in ISO format (YYYY-MM-DD). */
  date: string
  /** Selected time slot (e.g. "20:00"). */
  time: string
  /** Number of guests in the party. */
  guests: number
  /** Preferred seating area. */
  seatingArea: SeatingArea
  /** Optional customer notes or special requests. */
  notes?: string
}

export interface TableReservationCardProps {
  /** Restaurant display name shown in the card header. */
  restaurantName?: string
  /** Available reservation time slots. */
  availableTimes?: readonly string[]
  /** Maximum party size selectable in the guest dropdown. */
  maxGuests?: number
  /** Initial ISO date (YYYY-MM-DD). */
  defaultDate?: string
  /** Minimum selectable ISO date (YYYY-MM-DD). */
  minDate?: string
  /** Callback invoked when the reservation is confirmed. */
  onReserve?: (data: TableReservationData) => void
  className?: string
}

const DEFAULT_TIMES = ['12:00', '13:30', '19:00', '20:00', '21:30'] as const
const SEATING_AREAS: readonly SeatingArea[] = ['Salão interno', 'Varanda', 'Área externa']

/**
 * Restaurant table reservation form with date picker, time slot buttons,
 * guest count selector, seating area preference, and confirmation state.
 */
export function TableReservationCard({
  restaurantName = 'Bistrô Ametista',
  availableTimes = DEFAULT_TIMES,
  maxGuests = 10,
  defaultDate = '2026-12-20',
  minDate,
  onReserve,
  className,
}: TableReservationCardProps) {
  const [date, setDate] = useState<string | undefined>(defaultDate)
  const [time, setTime] = useState<string>(availableTimes[0] ?? '')
  const [guests, setGuests] = useState<string>('2')
  const [seatingArea, setSeatingArea] = useState<SeatingArea>('Salão interno')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [confirmedReservation, setConfirmedReservation] = useState<TableReservationData | null>(
    null,
  )

  const guestOptions = useMemo(
    () =>
      Array.from({ length: maxGuests }, (_, index) => {
        const count = index + 1
        return {
          value: String(count),
          label: count === 1 ? '1 pessoa' : `${count} pessoas`,
        }
      }),
    [maxGuests],
  )

  const handleConfirm = () => {
    if (!date) {
      setError('Selecione uma data para a reserva.')
      return
    }
    if (!time) {
      setError('Selecione um horário disponível.')
      return
    }

    const payload: TableReservationData = {
      date,
      time,
      guests: Number(guests) || 2,
      seatingArea,
      notes: notes.trim() || undefined,
    }
    setError(null)
    setConfirmedReservation(payload)
    onReserve?.(payload)
  }

  const handleReset = () => {
    setConfirmedReservation(null)
    setError(null)
  }

  if (confirmedReservation) {
    return (
      <Card className={cn('w-full max-w-2xl p-6', className)}>
        <Stack space={5}>
          <Inline align="center" space={3} className="justify-between">
            <Inline align="center" space={2.5}>
              <Box className="flex size-10 items-center justify-center rounded-am-full bg-am-success-surface text-am-success">
                <CalendarCheck aria-hidden="true" className="size-5" />
              </Box>
              <Stack space={0.5}>
                <Heading level={3} className="text-lg font-bold text-am-foreground">
                  Reserva confirmada
                </Heading>
                <Text variant="caption" className="text-am-muted">
                  {restaurantName}
                </Text>
              </Stack>
            </Inline>
            <Badge tone="success" appearance="solid">
              Confirmada
            </Badge>
          </Inline>

          <Region
            aria-label="Resumo da reserva"
            className="rounded-am-md border border-am-border bg-am-surface-muted p-4"
          >
            <List className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <ListItem className="flex items-center gap-2 text-sm text-am-foreground">
                <CalendarCheck aria-hidden="true" className="size-4 text-am-primary" />
                <Span>Data: {confirmedReservation.date}</Span>
              </ListItem>
              <ListItem className="flex items-center gap-2 text-sm text-am-foreground">
                <Clock aria-hidden="true" className="size-4 text-am-primary" />
                <Span>Horário: {confirmedReservation.time}</Span>
              </ListItem>
              <ListItem className="flex items-center gap-2 text-sm text-am-foreground">
                <Users aria-hidden="true" className="size-4 text-am-primary" />
                <Span>
                  {confirmedReservation.guests === 1
                    ? '1 pessoa'
                    : `${confirmedReservation.guests} pessoas`}
                </Span>
              </ListItem>
              <ListItem className="flex items-center gap-2 text-sm text-am-foreground">
                <MapPin aria-hidden="true" className="size-4 text-am-primary" />
                <Span>Área: {confirmedReservation.seatingArea}</Span>
              </ListItem>
            </List>
            {confirmedReservation.notes ? (
              <Text variant="caption" className="mt-3 text-am-muted">
                Observações: {confirmedReservation.notes}
              </Text>
            ) : null}
          </Region>

          <Box>
            <Button variant="tertiary" onClick={handleReset}>
              Alterar ou fazer nova reserva
            </Button>
          </Box>
        </Stack>
      </Card>
    )
  }

  return (
    <Card className={cn('w-full max-w-2xl p-6', className)}>
      <Stack space={5}>
        <Stack space={1}>
          <Heading level={3} className="text-xl font-bold text-am-foreground">
            Reservar mesa
          </Heading>
          <Text variant="caption" className="text-am-muted">
            {restaurantName} — escolha data, horário e ambiente de preferência.
          </Text>
        </Stack>

        <Box className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <DatePicker
            label="Data da reserva"
            required
            value={date}
            minDate={minDate}
            onChange={(nextDate) => {
              setError(null)
              setDate(nextDate)
            }}
          />

          <Select
            label="Número de pessoas"
            required
            options={guestOptions}
            value={guests}
            onValueChange={(next) => {
              if (next) setGuests(next)
            }}
          />
        </Box>

        <Region aria-label="Horários disponíveis">
          <Stack space={2}>
            <Text className="text-sm font-medium text-am-foreground">Horário</Text>
            <List className="flex flex-wrap gap-2">
              {availableTimes.map((slot) => {
                const isSelected = time === slot
                return (
                  <ListItem key={slot}>
                    <Button
                      variant={isSelected ? 'primary' : 'tertiary'}
                      size="sm"
                      aria-pressed={isSelected}
                      onClick={() => {
                        setError(null)
                        setTime(slot)
                      }}
                    >
                      {slot}
                    </Button>
                  </ListItem>
                )
              })}
            </List>
          </Stack>
        </Region>

        <RadioGroup
          label="Ambiente de preferência"
          orientation="horizontal"
          value={seatingArea}
          onValueChange={(value) => setSeatingArea(value as SeatingArea)}
          options={SEATING_AREAS.map((area) => ({
            value: area,
            label: area,
          }))}
        />

        <Textarea
          label="Observações (opcional)"
          placeholder="Ex.: aniversário, cadeira para bebê, restrição alimentar"
          rows={2}
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
        />

        {error ? (
          <Box
            role="alert"
            className="rounded-am-md border border-am-danger/30 bg-am-danger-surface px-3.5 py-2.5"
          >
            <Text variant="caption" className="font-medium text-am-danger">
              {error}
            </Text>
          </Box>
        ) : null}

        <Inline className="justify-end">
          <Button size="lg" onClick={handleConfirm}>
            Confirmar reserva
          </Button>
        </Inline>
      </Stack>
    </Card>
  )
}
