import { type KeyboardEvent, useMemo, useRef, useState } from 'react'
import { Alert } from '../../components/alert/alert'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card } from '../../components/card/card'
import {
  BuildingIcon,
  CheckCircleIcon,
  ClockIcon,
  CoffeeCupIcon,
  CreditCardIcon,
  GemIcon,
  GlobeIcon,
  HeartIcon,
  InfoIcon,
  MapPinIcon,
  MinusIcon,
  PizzaSliceIcon,
  PlusIcon,
  SparklesIcon,
  TicketIcon,
  UserIcon,
  UsersIcon,
  UtensilsIcon,
  VideoIcon,
} from '../../components/icon'
import { cn } from '../../lib/cn'
import { Article, Box, Grid, Heading, Inline, Region, Span, Stack, Text } from '../../primitives'

export type CinemaFormat = '2D' | '3D' | 'IMAX' | 'VIP'

export type CinemaAudioType = 'subtitled' | 'dubbed'

export interface CinemaShowtime {
  id: string
  cinemaName: string
  roomName: string
  time: string
  dateLabel?: string
  format: CinemaFormat
  audioType: CinemaAudioType
  price: number
  availableSeats: number
  soldOut?: boolean
}

export interface CinemaShowtimeSelectorProps {
  movieTitle: string
  ratingLabel?: string
  durationLabel?: string
  genreLabel?: string
  sessions: readonly CinemaShowtime[]
  selectedShowtimeId?: string
  defaultShowtimeId?: string
  onSelectShowtime?: (showtime: CinemaShowtime) => void
  className?: string
}

export type SeatCategory = 'standard' | 'wheelchair' | 'companion' | 'vip'

export interface CinemaSeat {
  id: string
  row: string
  number: number
  category: SeatCategory
  occupied?: boolean
  price?: number
}

export interface SeatMapSelectorProps {
  seats: readonly CinemaSeat[]
  selectedSeatIds?: readonly string[]
  defaultSelectedSeatIds?: readonly string[]
  maxSelectable?: number
  basePrice?: number
  vipPrice?: number
  screenLabel?: string
  onSelectionChange?: (selectedSeats: readonly CinemaSeat[]) => void
  className?: string
}

export type ConcessionCategory = 'combo' | 'popcorn' | 'drink' | 'snack'

export interface ConcessionCombo {
  id: string
  name: string
  description: string
  category: ConcessionCategory
  price: number
  servesLabel?: string
  badgeLabel?: string
}

export interface SelectedConcessionItem {
  combo: ConcessionCombo
  quantity: number
}

export interface CinemaOrderSummary {
  showtime?: CinemaShowtime | null
  selectedSeats: readonly CinemaSeat[]
  concessions: readonly SelectedConcessionItem[]
  ticketsSubtotal: number
  concessionsSubtotal: number
  totalAmount: number
}

export interface ConcessionComboBuilderProps {
  combos: readonly ConcessionCombo[]
  selectedShowtime?: CinemaShowtime | null
  selectedSeats?: readonly CinemaSeat[]
  baseTicketPrice?: number
  vipTicketPrice?: number
  quantities?: Record<string, number>
  onQuantitiesChange?: (quantities: Record<string, number>) => void
  onCheckout?: (summary: CinemaOrderSummary) => void
  className?: string
}

const FORMAT_FILTERS: readonly { id: 'all' | CinemaFormat; label: string }[] = [
  { id: 'all', label: 'Todos os formatos' },
  { id: '2D', label: '2D' },
  { id: '3D', label: '3D' },
  { id: 'IMAX', label: 'IMAX' },
  { id: 'VIP', label: 'VIP' },
]

const AUDIO_FILTERS: readonly { id: 'all' | CinemaAudioType; label: string }[] = [
  { id: 'all', label: 'Todos os áudios' },
  { id: 'subtitled', label: 'Legendado' },
  { id: 'dubbed', label: 'Dublado' },
]

const AUDIO_LABELS: Record<CinemaAudioType, string> = {
  subtitled: 'Legendado',
  dubbed: 'Dublado',
}

const FORMAT_TONES: Record<CinemaFormat, 'neutral' | 'primary' | 'warning' | 'success'> = {
  '2D': 'neutral',
  '3D': 'primary',
  IMAX: 'success',
  VIP: 'warning',
}

const SEAT_CATEGORY_LABELS: Record<SeatCategory, string> = {
  standard: 'Padrão',
  wheelchair: 'PCD / Cadeirante',
  companion: 'Acompanhante',
  vip: 'Poltrona VIP',
}

const CONCESSION_FILTERS: readonly { id: 'all' | ConcessionCategory; label: string }[] = [
  { id: 'all', label: 'Todos' },
  { id: 'combo', label: 'Combos' },
  { id: 'popcorn', label: 'Pipocas' },
  { id: 'drink', label: 'Bebidas' },
  { id: 'snack', label: 'Snacks' },
]

const CONCESSION_CATEGORY_LABELS: Record<ConcessionCategory, string> = {
  combo: 'Combo',
  popcorn: 'Pipoca',
  drink: 'Bebida',
  snack: 'Snack',
}

function formatCurrencyBrl(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value)
}

function resolveSeatPrice(seat: CinemaSeat, basePrice: number, vipPrice: number): number {
  if (typeof seat.price === 'number') return seat.price
  return seat.category === 'vip' ? vipPrice : basePrice
}

function getSeatAriaLabel(seat: CinemaSeat, isSelected: boolean): string {
  const categoryLabel = SEAT_CATEGORY_LABELS[seat.category]
  const stateLabel = seat.occupied ? 'Ocupado' : isSelected ? 'Selecionado' : 'Disponível'
  return `Fileira ${seat.row}, Assento ${seat.number}, ${categoryLabel}, ${stateLabel}`
}

/**
 * Cinema showtime grid grouped by cinema and room with format (2D/3D/IMAX/VIP)
 * and audio (Subtitled/Dubbed) filters.
 */
export function CinemaShowtimeSelector({
  movieTitle,
  ratingLabel,
  durationLabel,
  genreLabel,
  sessions,
  selectedShowtimeId,
  defaultShowtimeId,
  onSelectShowtime,
  className,
}: CinemaShowtimeSelectorProps) {
  const [formatFilter, setFormatFilter] = useState<'all' | CinemaFormat>('all')
  const [audioFilter, setAudioFilter] = useState<'all' | CinemaAudioType>('all')
  const [internalSelectedId, setInternalSelectedId] = useState<string>(
    defaultShowtimeId ?? sessions.find((s) => !s.soldOut && s.availableSeats > 0)?.id ?? '',
  )

  const activeShowtimeId = selectedShowtimeId ?? internalSelectedId

  const filteredSessions = useMemo(() => {
    return sessions.filter((session) => {
      if (formatFilter !== 'all' && session.format !== formatFilter) return false
      if (audioFilter !== 'all' && session.audioType !== audioFilter) return false
      return true
    })
  }, [sessions, formatFilter, audioFilter])

  const groupedByCinema = useMemo(() => {
    const groups = new Map<string, CinemaShowtime[]>()
    for (const session of filteredSessions) {
      const existing = groups.get(session.cinemaName)
      if (existing) {
        existing.push(session)
      } else {
        groups.set(session.cinemaName, [session])
      }
    }
    return Array.from(groups.entries())
  }, [filteredSessions])

  const selectedShowtime = useMemo(
    () => sessions.find((session) => session.id === activeShowtimeId) ?? null,
    [sessions, activeShowtimeId],
  )

  function handleSelectSession(session: CinemaShowtime) {
    if (session.soldOut || session.availableSeats <= 0) return
    if (selectedShowtimeId === undefined) {
      setInternalSelectedId(session.id)
    }
    onSelectShowtime?.(session)
  }

  return (
    <Region aria-label="Grade de sessões de cinema" className={cn('w-full', className)}>
      <Stack space={6}>
        <Card>
          <Card.Header>
            <Inline align="center" wrap space={3} className="justify-between">
              <Stack space={1}>
                <Inline space={2} align="center" wrap>
                  <VideoIcon className="h-5 w-5 text-am-primary" aria-hidden="true" />
                  <Heading level={2}>{movieTitle}</Heading>
                </Inline>
                <Inline space={2} align="center" wrap>
                  {genreLabel ? <Badge tone="neutral">{genreLabel}</Badge> : null}
                  {durationLabel ? (
                    <Badge tone="neutral">
                      <ClockIcon className="h-3.5 w-3.5" aria-hidden="true" />
                      {durationLabel}
                    </Badge>
                  ) : null}
                  {ratingLabel ? <Badge tone="primary">{ratingLabel}</Badge> : null}
                </Inline>
              </Stack>

              {selectedShowtime ? (
                <Box className="rounded-am-md border border-am-primary bg-am-surface-muted px-3 py-2">
                  <Stack space={0}>
                    <Text variant="caption" color="muted">
                      Sessão selecionada
                    </Text>
                    <Text variant="body-small" className="font-semibold text-am-foreground">
                      {selectedShowtime.cinemaName} · {selectedShowtime.time} (
                      {selectedShowtime.format})
                    </Text>
                  </Stack>
                </Box>
              ) : null}
            </Inline>
          </Card.Header>

          <Card.Content>
            <Stack space={4}>
              <Stack space={2}>
                <Text
                  variant="caption"
                  color="muted"
                  className="font-semibold uppercase tracking-wide"
                >
                  Formato da sala
                </Text>
                <Inline space={2} wrap>
                  {FORMAT_FILTERS.map((filter) => {
                    const active = formatFilter === filter.id
                    return (
                      <Button
                        key={filter.id}
                        size="sm"
                        variant={active ? 'primary' : 'secondary'}
                        aria-pressed={active}
                        onClick={() => setFormatFilter(filter.id)}
                      >
                        {filter.label}
                      </Button>
                    )
                  })}
                </Inline>
              </Stack>

              <Stack space={2}>
                <Text
                  variant="caption"
                  color="muted"
                  className="font-semibold uppercase tracking-wide"
                >
                  Áudio e legenda
                </Text>
                <Inline space={2} wrap>
                  {AUDIO_FILTERS.map((filter) => {
                    const active = audioFilter === filter.id
                    return (
                      <Button
                        key={filter.id}
                        size="sm"
                        variant={active ? 'primary' : 'secondary'}
                        aria-pressed={active}
                        onClick={() => setAudioFilter(filter.id)}
                      >
                        {filter.label}
                      </Button>
                    )
                  })}
                </Inline>
              </Stack>
            </Stack>
          </Card.Content>
        </Card>

        {groupedByCinema.length === 0 ? (
          <Alert tone="info" title="Nenhuma sessão encontrada">
            Ajuste os filtros de formato ou áudio para visualizar outros horários disponíveis.
          </Alert>
        ) : (
          <Stack space={4}>
            {groupedByCinema.map(([cinemaName, cinemaSessions]) => (
              <Article key={cinemaName}>
                <Card>
                  <Card.Header>
                    <Inline align="center" wrap space={2} className="justify-between">
                      <Inline space={2} align="center">
                        <MapPinIcon className="h-4 w-4 text-am-primary" aria-hidden="true" />
                        <Heading level={3}>{cinemaName}</Heading>
                      </Inline>
                      <Badge tone="neutral">{cinemaSessions.length} sessões</Badge>
                    </Inline>
                  </Card.Header>
                  <Card.Content>
                    <Grid columns={{ mobile: 1, tablet: 2, desktop: 3 }} space={3}>
                      {cinemaSessions.map((session) => {
                        const isSoldOut = Boolean(session.soldOut) || session.availableSeats <= 0
                        const isSelected = activeShowtimeId === session.id
                        return (
                          <Box
                            key={session.id}
                            className={cn(
                              'rounded-am-md border p-3 transition-colors',
                              isSelected
                                ? 'border-am-primary bg-am-surface-muted'
                                : 'border-am-border bg-am-surface',
                            )}
                          >
                            <Stack space={3}>
                              <Inline align="center" space={2} className="justify-between">
                                <Inline space={2} align="center">
                                  <BuildingIcon
                                    className="h-4 w-4 text-am-muted"
                                    aria-hidden="true"
                                  />
                                  <Text variant="body-small" className="font-semibold">
                                    {session.roomName}
                                  </Text>
                                </Inline>
                                <Inline space={1}>
                                  <Badge tone={FORMAT_TONES[session.format]}>
                                    {session.format}
                                  </Badge>
                                  <Badge tone="neutral">
                                    <GlobeIcon className="h-3 w-3" aria-hidden="true" />
                                    {AUDIO_LABELS[session.audioType]}
                                  </Badge>
                                </Inline>
                              </Inline>

                              <Inline align="center" space={2} className="justify-between">
                                <Stack space={0}>
                                  <Text
                                    variant="body"
                                    className="text-lg font-bold text-am-foreground"
                                  >
                                    {session.time}
                                  </Text>
                                  <Text variant="caption" color="muted">
                                    {isSoldOut
                                      ? 'Sessão esgotada'
                                      : `${session.availableSeats} assentos livres`}
                                  </Text>
                                </Stack>
                                <Stack space={1} className="items-end">
                                  <Text
                                    variant="body-small"
                                    className="font-semibold text-am-primary"
                                  >
                                    {formatCurrencyBrl(session.price)}
                                  </Text>
                                  <Button
                                    size="sm"
                                    variant={isSelected ? 'primary' : 'secondary'}
                                    disabled={isSoldOut}
                                    aria-pressed={isSelected}
                                    aria-label={`Selecionar sessão ${session.time} em ${session.cinemaName}, ${session.roomName}, ${session.format}, ${AUDIO_LABELS[session.audioType]}`}
                                    onClick={() => handleSelectSession(session)}
                                  >
                                    {isSoldOut
                                      ? 'Esgotado'
                                      : isSelected
                                        ? 'Selecionada'
                                        : 'Escolher'}
                                  </Button>
                                </Stack>
                              </Inline>
                            </Stack>
                          </Box>
                        )
                      })}
                    </Grid>
                  </Card.Content>
                </Card>
              </Article>
            ))}
          </Stack>
        )}
      </Stack>
    </Region>
  )
}

/**
 * Keyboard-accessible cinema seat map supporting rows A-H and Available,
 * Occupied, Selected, Wheelchair/PCD, Companion, and VIP/Loveseat states.
 */
export function SeatMapSelector({
  seats,
  selectedSeatIds,
  defaultSelectedSeatIds = [],
  maxSelectable = 8,
  basePrice = 38,
  vipPrice = 58,
  screenLabel = 'TELA DE PROJEÇÃO',
  onSelectionChange,
  className,
}: SeatMapSelectorProps) {
  const [internalSelectedIds, setInternalSelectedIds] = useState<string[]>(() => [
    ...defaultSelectedSeatIds,
  ])
  const [limitNotice, setLimitNotice] = useState<string | null>(null)
  const gridRef = useRef<HTMLDivElement | null>(null)

  const activeSelectedIds = selectedSeatIds ?? internalSelectedIds

  const rows = useMemo(() => {
    const grouped = new Map<string, CinemaSeat[]>()
    for (const seat of seats) {
      const list = grouped.get(seat.row)
      if (list) {
        list.push(seat)
      } else {
        grouped.set(seat.row, [seat])
      }
    }
    return Array.from(grouped.entries()).map(([row, rowSeats]) => ({
      row,
      seats: [...rowSeats].sort((a, b) => a.number - b.number),
    }))
  }, [seats])

  const selectedSeats = useMemo(
    () => seats.filter((seat) => activeSelectedIds.includes(seat.id)),
    [seats, activeSelectedIds],
  )

  const ticketsSubtotal = useMemo(
    () => selectedSeats.reduce((sum, seat) => sum + resolveSeatPrice(seat, basePrice, vipPrice), 0),
    [selectedSeats, basePrice, vipPrice],
  )

  function toggleSeat(seat: CinemaSeat) {
    if (seat.occupied) return
    const alreadySelected = activeSelectedIds.includes(seat.id)

    let nextIds: string[]
    if (alreadySelected) {
      nextIds = activeSelectedIds.filter((id) => id !== seat.id)
      setLimitNotice(null)
    } else {
      if (activeSelectedIds.length >= maxSelectable) {
        setLimitNotice(`Limite máximo de ${maxSelectable} assentos por compra atingido.`)
        return
      }
      nextIds = [...activeSelectedIds, seat.id]
      setLimitNotice(null)
    }

    if (selectedSeatIds === undefined) {
      setInternalSelectedIds(nextIds)
    }
    const nextSeats = seats.filter((item) => nextIds.includes(item.id))
    onSelectionChange?.(nextSeats)
  }

  // Moves focus across enabled seats when the user navigates the grid with arrow keys.
  function handleSeatKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
    rowIndex: number,
    colIndex: number,
  ) {
    const currentRow = rows[rowIndex]
    if (!currentRow) return

    let targetSeat: CinemaSeat | undefined

    if (event.key === 'ArrowRight') {
      targetSeat = currentRow.seats.slice(colIndex + 1).find((s) => !s.occupied)
    } else if (event.key === 'ArrowLeft') {
      targetSeat = [...currentRow.seats.slice(0, colIndex)].reverse().find((s) => !s.occupied)
    } else if (event.key === 'Home') {
      targetSeat = currentRow.seats.find((s) => !s.occupied)
    } else if (event.key === 'End') {
      targetSeat = [...currentRow.seats].reverse().find((s) => !s.occupied)
    } else if (event.key === 'ArrowDown') {
      for (let r = rowIndex + 1; r < rows.length; r += 1) {
        const candidate = rows[r]?.seats[colIndex]
        if (candidate && !candidate.occupied) {
          targetSeat = candidate
          break
        }
        const fallback = rows[r]?.seats.find((s) => !s.occupied)
        if (fallback) {
          targetSeat = fallback
          break
        }
      }
    } else if (event.key === 'ArrowUp') {
      for (let r = rowIndex - 1; r >= 0; r -= 1) {
        const candidate = rows[r]?.seats[colIndex]
        if (candidate && !candidate.occupied) {
          targetSeat = candidate
          break
        }
        const fallback = rows[r]?.seats.find((s) => !s.occupied)
        if (fallback) {
          targetSeat = fallback
          break
        }
      }
    } else {
      return
    }

    if (targetSeat) {
      event.preventDefault()
      gridRef.current
        ?.querySelector<HTMLButtonElement>(`[data-seat-id="${targetSeat.id}"]`)
        ?.focus()
    }
  }

  return (
    <Region aria-label="Mapa interativo de assentos" className={cn('w-full', className)}>
      <Card>
        <Card.Header>
          <Inline align="center" wrap space={2} className="justify-between">
            <Stack space={1}>
              <Heading level={2}>Escolha seus assentos</Heading>
              <Text variant="body-small" color="muted">
                Use o mouse ou as setas do teclado para navegar entre as fileiras.
              </Text>
            </Stack>
            <Badge tone="primary">
              {selectedSeats.length}/{maxSelectable} selecionados
            </Badge>
          </Inline>
        </Card.Header>

        <Card.Content>
          <Stack space={5}>
            <Box className="rounded-am-md border border-am-border bg-am-surface-muted px-4 py-2 text-center">
              <Text variant="caption" color="muted" className="font-bold tracking-widest">
                {screenLabel}
              </Text>
            </Box>

            <Box ref={gridRef}>
              <Stack space={2}>
                {rows.map((rowGroup, rowIndex) => (
                  <Inline
                    key={rowGroup.row}
                    align="center"
                    space={2}
                    wrap
                    className="justify-center"
                  >
                    <Span className="w-6 text-center text-xs font-bold text-am-muted">
                      {rowGroup.row}
                    </Span>
                    <Inline space={1} wrap>
                      {rowGroup.seats.map((seat, colIndex) => {
                        const isSelected = activeSelectedIds.includes(seat.id)
                        const isOccupied = Boolean(seat.occupied)
                        const isWheelchair = seat.category === 'wheelchair'
                        const isCompanion = seat.category === 'companion'
                        const isVip = seat.category === 'vip'

                        return (
                          <Button
                            key={seat.id}
                            data-seat-id={seat.id}
                            size="sm"
                            variant={isSelected ? 'primary' : 'secondary'}
                            disabled={isOccupied}
                            aria-pressed={isSelected}
                            aria-label={getSeatAriaLabel(seat, isSelected)}
                            onKeyDown={(event) => handleSeatKeyDown(event, rowIndex, colIndex)}
                            onClick={() => toggleSeat(seat)}
                            className={cn(
                              'min-w-[2.5rem] px-2',
                              !isSelected &&
                                !isOccupied &&
                                isWheelchair &&
                                'border-am-primary text-am-primary',
                              !isSelected &&
                                !isOccupied &&
                                isCompanion &&
                                'border-am-border bg-am-surface-muted',
                              !isSelected &&
                                !isOccupied &&
                                isVip &&
                                'border-am-primary bg-am-surface-muted font-bold',
                            )}
                          >
                            <Inline space={1} align="center">
                              {isWheelchair ? (
                                <UserIcon className="h-3 w-3" aria-hidden="true" />
                              ) : isCompanion ? (
                                <UsersIcon className="h-3 w-3" aria-hidden="true" />
                              ) : isVip ? (
                                <GemIcon className="h-3 w-3" aria-hidden="true" />
                              ) : null}
                              <Span className="text-xs">{seat.id}</Span>
                            </Inline>
                          </Button>
                        )
                      })}
                    </Inline>
                  </Inline>
                ))}
              </Stack>
            </Box>

            <Box className="rounded-am-md border border-am-border bg-am-surface-muted p-3">
              <Inline space={3} wrap align="center" className="justify-center">
                <Badge tone="neutral">Disponível</Badge>
                <Badge tone="primary" appearance="solid">
                  Selecionado
                </Badge>
                <Badge tone="danger">Ocupado</Badge>
                <Badge tone="primary">
                  <UserIcon className="h-3 w-3" aria-hidden="true" />
                  PCD / Cadeirante
                </Badge>
                <Badge tone="neutral">
                  <UsersIcon className="h-3 w-3" aria-hidden="true" />
                  Acompanhante
                </Badge>
                <Badge tone="warning">
                  <GemIcon className="h-3 w-3" aria-hidden="true" />
                  Poltrona VIP
                </Badge>
              </Inline>
            </Box>

            {limitNotice ? (
              <Alert tone="warning" title="Limite de assentos">
                {limitNotice}
              </Alert>
            ) : null}

            <Box className="rounded-am-md border border-am-border bg-am-surface p-3">
              <Inline align="center" wrap space={3} className="justify-between">
                <Stack space={1}>
                  <Text variant="caption" color="muted">
                    Assentos selecionados
                  </Text>
                  {selectedSeats.length === 0 ? (
                    <Text variant="body-small" color="muted">
                      Nenhum assento selecionado até o momento.
                    </Text>
                  ) : (
                    <Inline space={1} wrap>
                      {selectedSeats.map((seat) => (
                        <Badge key={seat.id} tone="primary">
                          {seat.id} · {SEAT_CATEGORY_LABELS[seat.category]}
                        </Badge>
                      ))}
                    </Inline>
                  )}
                </Stack>
                <Stack space={0} className="items-end">
                  <Text variant="caption" color="muted">
                    Subtotal ingressos
                  </Text>
                  <Text variant="body" className="text-lg font-bold text-am-primary">
                    {formatCurrencyBrl(ticketsSubtotal)}
                  </Text>
                </Stack>
              </Inline>
            </Box>
          </Stack>
        </Card.Content>
      </Card>
    </Region>
  )
}

function getConcessionIcon(category: ConcessionCategory) {
  switch (category) {
    case 'drink':
      return <CoffeeCupIcon className="h-4 w-4 text-am-primary" aria-hidden="true" />
    case 'popcorn':
      return <SparklesIcon className="h-4 w-4 text-am-primary" aria-hidden="true" />
    case 'snack':
      return <PizzaSliceIcon className="h-4 w-4 text-am-primary" aria-hidden="true" />
    case 'combo':
    default:
      return <UtensilsIcon className="h-4 w-4 text-am-primary" aria-hidden="true" />
  }
}

/**
 * Concession (bomboniere) combo builder integrated with selected showtime
 * and cinema seats for unified checkout summary.
 */
export function ConcessionComboBuilder({
  combos,
  selectedShowtime,
  selectedSeats = [],
  baseTicketPrice = 38,
  vipTicketPrice = 58,
  quantities,
  onQuantitiesChange,
  onCheckout,
  className,
}: ConcessionComboBuilderProps) {
  const [categoryFilter, setCategoryFilter] = useState<'all' | ConcessionCategory>('all')
  const [internalQuantities, setInternalQuantities] = useState<Record<string, number>>({})
  const [confirmedOrder, setConfirmedOrder] = useState<CinemaOrderSummary | null>(null)

  const activeQuantities = quantities ?? internalQuantities

  const filteredCombos = useMemo(() => {
    if (categoryFilter === 'all') return combos
    return combos.filter((combo) => combo.category === categoryFilter)
  }, [combos, categoryFilter])

  const selectedConcessions = useMemo<SelectedConcessionItem[]>(() => {
    return combos
      .map((combo) => ({
        combo,
        quantity: activeQuantities[combo.id] ?? 0,
      }))
      .filter((item) => item.quantity > 0)
  }, [combos, activeQuantities])

  const effectiveBasePrice = selectedShowtime?.price ?? baseTicketPrice

  const ticketsSubtotal = useMemo(
    () =>
      selectedSeats.reduce(
        (sum, seat) => sum + resolveSeatPrice(seat, effectiveBasePrice, vipTicketPrice),
        0,
      ),
    [selectedSeats, effectiveBasePrice, vipTicketPrice],
  )

  const concessionsSubtotal = useMemo(
    () => selectedConcessions.reduce((sum, item) => sum + item.combo.price * item.quantity, 0),
    [selectedConcessions],
  )

  const totalAmount = ticketsSubtotal + concessionsSubtotal

  function updateQuantity(comboId: string, delta: number) {
    const current = activeQuantities[comboId] ?? 0
    const next = Math.max(0, Math.min(10, current + delta))
    const nextMap = { ...activeQuantities, [comboId]: next }
    if (next === 0) {
      delete nextMap[comboId]
    }
    if (quantities === undefined) {
      setInternalQuantities(nextMap)
    }
    setConfirmedOrder(null)
    onQuantitiesChange?.(nextMap)
  }

  function handleCheckout() {
    const summary: CinemaOrderSummary = {
      showtime: selectedShowtime ?? null,
      selectedSeats,
      concessions: selectedConcessions,
      ticketsSubtotal,
      concessionsSubtotal,
      totalAmount,
    }
    setConfirmedOrder(summary)
    onCheckout?.(summary)
  }

  return (
    <Region
      aria-label="Bomboniere e resumo do pedido de cinema"
      className={cn('w-full', className)}
    >
      <Grid columns={{ mobile: 1, desktop: 3 }} space={6}>
        <Box className="desktop:col-span-2">
          <Stack space={4}>
            <Stack space={1}>
              <Heading level={2}>Bomboniere & Combos</Heading>
              <Text variant="body-small" color="muted">
                Adicione pipocas, bebidas e combos para retirar sem fila antes da sessão.
              </Text>
            </Stack>

            <Inline space={2} wrap>
              {CONCESSION_FILTERS.map((filter) => {
                const active = categoryFilter === filter.id
                return (
                  <Button
                    key={filter.id}
                    size="sm"
                    variant={active ? 'primary' : 'secondary'}
                    aria-pressed={active}
                    onClick={() => setCategoryFilter(filter.id)}
                  >
                    {filter.label}
                  </Button>
                )
              })}
            </Inline>

            <Grid columns={{ mobile: 1, tablet: 2 }} space={4}>
              {filteredCombos.map((combo) => {
                const qty = activeQuantities[combo.id] ?? 0
                return (
                  <Article key={combo.id}>
                    <Card className={cn(qty > 0 && 'border-am-primary')}>
                      <Card.Header>
                        <Inline align="start" space={2} className="justify-between">
                          <Inline space={2} align="center">
                            {getConcessionIcon(combo.category)}
                            <Heading level={3}>{combo.name}</Heading>
                          </Inline>
                          {combo.badgeLabel ? (
                            <Badge tone="warning">{combo.badgeLabel}</Badge>
                          ) : (
                            <Badge tone="neutral">
                              {CONCESSION_CATEGORY_LABELS[combo.category]}
                            </Badge>
                          )}
                        </Inline>
                      </Card.Header>
                      <Card.Content>
                        <Stack space={3}>
                          <Text variant="body-small" color="muted">
                            {combo.description}
                          </Text>
                          {combo.servesLabel ? (
                            <Inline space={1} align="center">
                              <HeartIcon className="h-3.5 w-3.5 text-am-muted" aria-hidden="true" />
                              <Text variant="caption" color="muted">
                                {combo.servesLabel}
                              </Text>
                            </Inline>
                          ) : null}
                        </Stack>
                      </Card.Content>
                      <Card.Footer>
                        <Inline align="center" space={2} className="justify-between">
                          <Text variant="body" className="font-bold text-am-primary">
                            {formatCurrencyBrl(combo.price)}
                          </Text>
                          <Inline space={2} align="center">
                            <Button
                              size="sm"
                              variant="secondary"
                              disabled={qty === 0}
                              aria-label={`Remover 1 ${combo.name}`}
                              onClick={() => updateQuantity(combo.id, -1)}
                            >
                              <MinusIcon className="h-3.5 w-3.5" aria-hidden="true" />
                            </Button>
                            <Span className="min-w-[1.5rem] text-center text-sm font-semibold">
                              {qty}
                            </Span>
                            <Button
                              size="sm"
                              variant="secondary"
                              disabled={qty >= 10}
                              aria-label={`Adicionar 1 ${combo.name}`}
                              onClick={() => updateQuantity(combo.id, 1)}
                            >
                              <PlusIcon className="h-3.5 w-3.5" aria-hidden="true" />
                            </Button>
                          </Inline>
                        </Inline>
                      </Card.Footer>
                    </Card>
                  </Article>
                )
              })}
            </Grid>
          </Stack>
        </Box>

        <Card>
          <Card.Header>
            <Inline space={2} align="center">
              <TicketIcon className="h-5 w-5 text-am-primary" aria-hidden="true" />
              <Heading level={3}>Resumo do Pedido</Heading>
            </Inline>
          </Card.Header>
          <Card.Content>
            <Stack space={4}>
              {selectedShowtime ? (
                <Box className="rounded-am-md border border-am-border bg-am-surface-muted p-3">
                  <Stack space={1}>
                    <Text variant="caption" color="muted" className="font-semibold uppercase">
                      Sessão
                    </Text>
                    <Text variant="body-small" className="font-semibold">
                      {selectedShowtime.cinemaName} — {selectedShowtime.roomName}
                    </Text>
                    <Text variant="caption" color="muted">
                      {selectedShowtime.time} · {selectedShowtime.format} ·{' '}
                      {AUDIO_LABELS[selectedShowtime.audioType]}
                    </Text>
                  </Stack>
                </Box>
              ) : (
                <Inline space={2} align="center">
                  <InfoIcon className="h-4 w-4 text-am-muted" aria-hidden="true" />
                  <Text variant="caption" color="muted">
                    Nenhuma sessão vinculada ao resumo.
                  </Text>
                </Inline>
              )}

              <Stack space={1}>
                <Inline align="center" className="justify-between">
                  <Text variant="body-small" color="muted">
                    Ingressos ({selectedSeats.length})
                  </Text>
                  <Text variant="body-small" className="font-semibold">
                    {formatCurrencyBrl(ticketsSubtotal)}
                  </Text>
                </Inline>
                {selectedSeats.length > 0 ? (
                  <Text variant="caption" color="muted">
                    Assentos: {selectedSeats.map((s) => s.id).join(', ')}
                  </Text>
                ) : null}
              </Stack>

              <Stack space={1}>
                <Inline align="center" className="justify-between">
                  <Text variant="body-small" color="muted">
                    Bomboniere ({selectedConcessions.reduce((acc, item) => acc + item.quantity, 0)})
                  </Text>
                  <Text variant="body-small" className="font-semibold">
                    {formatCurrencyBrl(concessionsSubtotal)}
                  </Text>
                </Inline>
                {selectedConcessions.map((item) => (
                  <Inline key={item.combo.id} align="center" className="justify-between">
                    <Text variant="caption" color="muted">
                      {item.quantity}x {item.combo.name}
                    </Text>
                    <Text variant="caption" className="font-medium">
                      {formatCurrencyBrl(item.combo.price * item.quantity)}
                    </Text>
                  </Inline>
                ))}
              </Stack>

              <Box className="border-t border-am-border pt-3">
                <Inline align="center" className="justify-between">
                  <Text variant="body" className="font-bold">
                    Total
                  </Text>
                  <Text variant="body" className="text-xl font-bold text-am-primary">
                    {formatCurrencyBrl(totalAmount)}
                  </Text>
                </Inline>
              </Box>

              {confirmedOrder ? (
                <Alert tone="success" title="Pedido confirmado">
                  <Inline space={2} align="center">
                    <CheckCircleIcon className="h-4 w-4" aria-hidden="true" />
                    <Span>
                      Total de {formatCurrencyBrl(confirmedOrder.totalAmount)} pronto para
                      pagamento.
                    </Span>
                  </Inline>
                </Alert>
              ) : null}
            </Stack>
          </Card.Content>
          <Card.Footer>
            <Button
              fullWidth
              variant="primary"
              disabled={selectedSeats.length === 0 && selectedConcessions.length === 0}
              startIcon={<CreditCardIcon className="h-4 w-4" aria-hidden="true" />}
              onClick={handleCheckout}
            >
              Finalizar pedido
            </Button>
          </Card.Footer>
        </Card>
      </Grid>
    </Region>
  )
}
