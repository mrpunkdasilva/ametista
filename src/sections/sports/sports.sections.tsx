import { useMemo, useState } from 'react'
import { Alert } from '../../components/alert/alert'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card } from '../../components/card/card'
import { Checkbox } from '../../components/checkbox/checkbox'
import { CopyButton } from '../../components/copy-button/copy-button'
import { DataCard } from '../../components/data-card/data-card'
import { DatePicker } from '../../components/date-picker/date-picker'
import { EmptyState } from '../../components/empty-state/empty-state'
import {
  ActivityIcon,
  AlertTriangleIcon,
  AwardIcon,
  CalendarIcon,
  CheckCircleIcon,
  ClockIcon,
  FilterIcon,
  FlagIcon,
  Icon,
  MapPinIcon,
  QrCodeIcon,
  RefreshCwIcon,
  SearchIcon,
  ShieldCheckIcon,
  SparklesIcon,
  TimerIcon,
  TrophyIcon,
  UserIcon,
  UsersIcon,
  WhatsAppIcon,
} from '../../components/icon'
import { Input } from '../../components/input/input'
import { Select, type SelectOption } from '../../components/select/select'
import { Tabs, type TabItem } from '../../components/tabs/tabs'
import { Timeline, type TimelineItem } from '../../components/timeline/timeline'
import {
  buildCourtBookingSummary,
  buildCourtCheckInPayload,
  buildSportsWhatsAppUrl,
  buildTournamentMatchSummary,
  calculateCourtBookingTotal,
  courtSlotStatusMeta,
  courtSurfaceMeta,
  formatCourtIdentifier,
  formatSportsCurrency,
  formatTournamentMatchCode,
  matchResultStatusMeta,
  sportDisciplineMeta,
  tournamentStageMeta,
  type CourtBookingAddOn,
  type CourtBookingSummary,
  type CourtSlotStatus,
  type CourtSurfaceType,
  type MatchResultStatus,
  type SportDiscipline,
  type TournamentMatchSummary,
  type TournamentStage,
} from '../../domains/sports'
import { cn } from '../../lib/cn'
import {
  Box,
  Grid,
  Heading,
  Inline,
  LandmarkHeader,
  Region,
  Span,
  Stack,
  Text,
} from '../../primitives'

/* -------------------------------------------------------------------------- */
/* Shared Constants & Types                                                   */
/* -------------------------------------------------------------------------- */

const ALL_DISCIPLINES: readonly SportDiscipline[] = [
  'tennis',
  'padel',
  'futsal',
  'basketball',
  'beach-tennis',
  'volleyball',
]

const ALL_SURFACES: readonly CourtSurfaceType[] = [
  'hard-court',
  'clay',
  'synthetic-turf',
  'wood-parquet',
  'sand',
]

const ALL_TOURNAMENT_STAGES: readonly TournamentStage[] = [
  'registration',
  'group-stage',
  'knockout',
  'finals',
  'completed',
]

const ALL_MATCH_STATUSES: readonly MatchResultStatus[] = [
  'scheduled',
  'in-progress',
  'finished',
  'walkover',
  'postponed',
]

const DURATION_OPTIONS: readonly number[] = [60, 90, 120]

export interface CourtTimeSlot {
  id: string
  timeSlot: string
  status: CourtSlotStatus
  note?: string
}

export interface SportsCourtItem {
  id: string
  courtNumber: number | string
  venueName?: string
  venueCode?: string
  discipline: SportDiscipline
  surface: CourtSurfaceType
  hourlyRate: number
  indoor?: boolean
  lightingIncluded?: boolean
  slots: readonly CourtTimeSlot[]
}

export interface ConfirmedCourtBooking extends CourtBookingSummary {
  qrPayload: string
  summaryText: string
  whatsappUrl?: string
}

export interface CourtBookingExplorerProps {
  venueName?: string
  venueCode?: string
  courts: readonly SportsCourtItem[]
  addOns?: readonly CourtBookingAddOn[]
  defaultDate?: string
  minDate?: string
  whatsappPhone?: string
  title?: string
  description?: string
  onConfirmBooking?: (booking: ConfirmedCourtBooking) => void
  onCancelBooking?: (reservationCode: string) => void
  className?: string
}

export interface TournamentMatchItem extends TournamentMatchSummary {
  id: string
  roundNumber?: number
  matchNumber?: number
  scheduledTime?: string
}

export interface TournamentBracketCenterProps {
  tournamentName: string
  tournamentPrefix?: string
  discipline: SportDiscipline
  currentStage: TournamentStage
  matches: readonly TournamentMatchItem[]
  whatsappPhone?: string
  title?: string
  description?: string
  onUpdateMatch?: (updatedMatch: TournamentMatchItem) => void
  className?: string
}

export type VenueCheckInStatus = 'awaiting-arrival' | 'checked-in' | 'weather-hold' | 'completed'

export interface VenueReservationRecord extends CourtBookingSummary {
  id: string
  checkInStatus: VenueCheckInStatus
  checkedInAt?: string
}

export interface VenueCheckInDeskProps {
  venueName?: string
  reservations: readonly VenueReservationRecord[]
  onCheckIn?: (reservationCode: string) => void
  onToggleWeatherHold?: (reservationCode: string, held: boolean) => void
  title?: string
  description?: string
  className?: string
}

function generateCourtReservationCode(courtIdentifier: string, timeSlot: string): string {
  const prefix = courtIdentifier.split('-')[0]?.slice(0, 4) || 'SPT'
  const slotDigits = timeSlot.replace(/\D/g, '') || '0900'
  return `${prefix}-${slotDigits}`
}

function getCurrentTimeLabel(): string {
  const now = new Date()
  const hours = String(now.getHours()).padStart(2, '0')
  const minutes = String(now.getMinutes()).padStart(2, '0')
  return `${hours}:${minutes}`
}

/* -------------------------------------------------------------------------- */
/* Section 1: CourtBookingExplorer                                            */
/* -------------------------------------------------------------------------- */

/**
 * Interactive sports venue and court booking explorer with discipline/surface/date
 * filtering, slot availability grid, add-on calculation, QR check-in payload,
 * and WhatsApp confirmation export.
 */
export function CourtBookingExplorer({
  venueName = 'Ametista Sports Complex',
  venueCode = 'ARENA',
  courts,
  addOns = [],
  defaultDate = '2026-12-21',
  minDate,
  whatsappPhone,
  title = 'Court Availability & Booking',
  description = 'Filter by sport, court surface, and date to reserve an open time slot with instant QR check-in.',
  onConfirmBooking,
  onCancelBooking,
  className,
}: CourtBookingExplorerProps) {
  const [selectedDiscipline, setSelectedDiscipline] = useState<'all' | SportDiscipline>('all')
  const [selectedSurface, setSelectedSurface] = useState<'all' | CourtSurfaceType>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [matchDate, setMatchDate] = useState<string | undefined>(defaultDate)
  const [selectedCourtId, setSelectedCourtId] = useState<string | null>(null)
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null)
  const [durationMinutes, setDurationMinutes] = useState<number>(60)
  const [selectedAddOnIds, setSelectedAddOnIds] = useState<string[]>([])
  const [playerName, setPlayerName] = useState('')
  const [playerError, setPlayerError] = useState<string | undefined>(undefined)
  const [confirmedBooking, setConfirmedBooking] = useState<ConfirmedCourtBooking | null>(null)
  const [bookedSlotKeys, setBookedSlotKeys] = useState<Record<string, boolean>>({})
  const [statusAnnouncement, setStatusAnnouncement] = useState('')

  const availableDisciplines = useMemo(() => {
    const present = new Set(courts.map((court) => court.discipline))
    return ALL_DISCIPLINES.filter((discipline) => present.has(discipline))
  }, [courts])

  const surfaceOptions = useMemo<SelectOption[]>(
    () => [
      { label: 'All surfaces', value: 'all' },
      ...ALL_SURFACES.map((surface) => ({
        label: courtSurfaceMeta[surface].label,
        value: surface,
      })),
    ],
    [],
  )

  const normalizedCourts = useMemo(
    () =>
      courts.map((court) => {
        const resolvedVenueName = court.venueName ?? venueName
        const resolvedVenueCode = court.venueCode ?? venueCode
        const courtIdentifier = formatCourtIdentifier(
          resolvedVenueCode,
          court.courtNumber,
          court.surface,
        )
        const resolvedSlots = court.slots.map((slot) => {
          const slotKey = `${court.id}:${slot.id}`
          if (bookedSlotKeys[slotKey]) {
            return { ...slot, status: 'booked' as CourtSlotStatus }
          }
          return slot
        })

        return {
          ...court,
          resolvedVenueName,
          courtIdentifier,
          resolvedSlots,
        }
      }),
    [bookedSlotKeys, courts, venueCode, venueName],
  )

  const filteredCourts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return normalizedCourts.filter((court) => {
      if (selectedDiscipline !== 'all' && court.discipline !== selectedDiscipline) {
        return false
      }
      if (selectedSurface !== 'all' && court.surface !== selectedSurface) {
        return false
      }
      if (!query) return true

      const disciplineLabel = sportDisciplineMeta[court.discipline].label.toLowerCase()
      const surfaceLabel = courtSurfaceMeta[court.surface].label.toLowerCase()
      return (
        court.courtIdentifier.toLowerCase().includes(query) ||
        court.resolvedVenueName.toLowerCase().includes(query) ||
        disciplineLabel.includes(query) ||
        surfaceLabel.includes(query)
      )
    })
  }, [normalizedCourts, searchQuery, selectedDiscipline, selectedSurface])

  const metrics = useMemo(() => {
    const totalCourts = normalizedCourts.length
    let openSlots = 0
    let weatherOrMaintenance = 0
    for (const court of normalizedCourts) {
      for (const slot of court.resolvedSlots) {
        if (courtSlotStatusMeta[slot.status].bookable) {
          openSlots += 1
        }
        if (slot.status === 'weather-hold' || slot.status === 'maintenance') {
          weatherOrMaintenance += 1
        }
      }
    }
    return {
      totalCourts,
      openSlots,
      weatherOrMaintenance,
    }
  }, [normalizedCourts])

  const selectedCourt = useMemo(
    () => normalizedCourts.find((court) => court.id === selectedCourtId) ?? null,
    [normalizedCourts, selectedCourtId],
  )

  const selectedSlot = useMemo(
    () => selectedCourt?.resolvedSlots.find((slot) => slot.id === selectedSlotId) ?? null,
    [selectedCourt, selectedSlotId],
  )

  const selectedAddOns = useMemo(
    () => addOns.filter((item) => selectedAddOnIds.includes(item.id)),
    [addOns, selectedAddOnIds],
  )

  const calculatedTotal = useMemo(() => {
    if (!selectedCourt) return 0
    return calculateCourtBookingTotal(selectedCourt.hourlyRate, durationMinutes, selectedAddOns)
  }, [durationMinutes, selectedAddOns, selectedCourt])

  const handleSelectSlot = (courtId: string, slot: CourtTimeSlot, courtIdentifier: string) => {
    if (!courtSlotStatusMeta[slot.status].bookable) return
    setConfirmedBooking(null)
    setSelectedCourtId(courtId)
    setSelectedSlotId(slot.id)
    setPlayerError(undefined)
    setStatusAnnouncement(`Selected ${courtIdentifier} at ${slot.timeSlot}.`)
  }

  const handlePickFirstAvailableSlot = () => {
    for (const court of filteredCourts) {
      const openSlot = court.resolvedSlots.find((slot) => courtSlotStatusMeta[slot.status].bookable)
      if (openSlot) {
        handleSelectSlot(court.id, openSlot, court.courtIdentifier)
        return
      }
    }
  }

  const handleToggleAddOn = (addOnId: string, checked: boolean) => {
    setSelectedAddOnIds((prev) =>
      checked ? [...prev, addOnId] : prev.filter((id) => id !== addOnId),
    )
  }

  const handleResetFilters = () => {
    setSelectedDiscipline('all')
    setSelectedSurface('all')
    setSearchQuery('')
    setStatusAnnouncement('Cleared all court filters.')
  }

  const handleConfirm = (event: React.FormEvent) => {
    event.preventDefault()
    if (!selectedCourt || !selectedSlot) return

    const trimmedPlayer = playerName.trim()
    if (!trimmedPlayer) {
      setPlayerError('Enter the player or team captain name.')
      return
    }

    const reservationCode = generateCourtReservationCode(
      selectedCourt.courtIdentifier,
      selectedSlot.timeSlot,
    )
    const resolvedDate = matchDate ?? defaultDate
    const totalAmount = calculateCourtBookingTotal(
      selectedCourt.hourlyRate,
      durationMinutes,
      selectedAddOns,
    )

    const qrPayload = buildCourtCheckInPayload({
      reservationCode,
      venueName: selectedCourt.resolvedVenueName,
      courtIdentifier: selectedCourt.courtIdentifier,
      discipline: selectedCourt.discipline,
      matchDate: resolvedDate,
      timeSlot: selectedSlot.timeSlot,
      playerName: trimmedPlayer,
    })

    const summaryData: CourtBookingSummary = {
      reservationCode,
      venueName: selectedCourt.resolvedVenueName,
      courtIdentifier: selectedCourt.courtIdentifier,
      discipline: selectedCourt.discipline,
      surface: selectedCourt.surface,
      matchDate: resolvedDate,
      timeSlot: selectedSlot.timeSlot,
      durationMinutes,
      playerName: trimmedPlayer,
      hourlyRate: selectedCourt.hourlyRate,
      addOns: selectedAddOns,
      totalAmount,
    }

    const summaryText = buildCourtBookingSummary(summaryData)
    const whatsappUrl = whatsappPhone
      ? buildSportsWhatsAppUrl(whatsappPhone, summaryText)
      : undefined

    const booking: ConfirmedCourtBooking = {
      ...summaryData,
      qrPayload,
      summaryText,
      whatsappUrl,
    }

    setBookedSlotKeys((prev) => ({
      ...prev,
      [`${selectedCourt.id}:${selectedSlot.id}`]: true,
    }))
    setConfirmedBooking(booking)
    setPlayerError(undefined)
    setStatusAnnouncement(
      `Confirmed booking ${reservationCode} for ${selectedCourt.courtIdentifier} at ${selectedSlot.timeSlot}.`,
    )
    onConfirmBooking?.(booking)
  }

  const handleUndoBooking = () => {
    if (!confirmedBooking) return
    const code = confirmedBooking.reservationCode
    if (selectedCourt && selectedSlot) {
      const slotKey = `${selectedCourt.id}:${selectedSlot.id}`
      setBookedSlotKeys((prev) => {
        const next = { ...prev }
        delete next[slotKey]
        return next
      })
    }
    setConfirmedBooking(null)
    setStatusAnnouncement(`Cancelled reservation ${code} and released the slot.`)
    onCancelBooking?.(code)
  }

  return (
    <Region aria-label={title} className={cn('w-full', className)}>
      <Stack space={6}>
        <LandmarkHeader className="flex flex-col gap-4 border-b border-am-border pb-4 sm:flex-row sm:items-end sm:justify-between">
          <Stack space={1}>
            <Inline align="center" space={2}>
              <Icon icon={TrophyIcon} size="md" tone="primary" />
              <Text variant="eyebrow" color="muted">
                {venueName}
              </Text>
            </Inline>
            <Heading level={2} variant="title-2">
              {title}
            </Heading>
            <Text variant="body-small" color="muted">
              {description}
            </Text>
          </Stack>

          <Badge tone="primary" appearance="soft">
            {availableDisciplines.length} active sports
          </Badge>
        </LandmarkHeader>

        <Grid columns={{ mobile: 1, tablet: 3 }} space={4}>
          <DataCard
            title="Active Courts"
            value={metrics.totalCourts}
            description="Standardized courts across surfaces"
            headingLevel="h3"
            icon={<Icon icon={MapPinIcon} size="sm" tone="primary" />}
          />
          <DataCard
            title="Open Slots Today"
            value={metrics.openSlots}
            description="Ready for instant confirmation"
            headingLevel="h3"
            icon={<Icon icon={ClockIcon} size="sm" tone="success" />}
            delta={{ value: 'Live', direction: 'up', sentiment: 'positive', label: 'schedule' }}
          />
          <DataCard
            title="Weather & Maintenance"
            value={metrics.weatherOrMaintenance}
            description="Slots held by weather or upkeep"
            headingLevel="h3"
            icon={<Icon icon={AlertTriangleIcon} size="sm" tone="warning" />}
          />
        </Grid>

        <Card variant="outlined">
          <Card.Content className="pt-4 sm:pt-5">
            <Stack space={4}>
              <Stack space={2}>
                <Inline align="center" space={1.5}>
                  <Icon icon={FilterIcon} size="sm" tone="muted" />
                  <Text variant="caption" className="font-semibold text-am-foreground">
                    Filter by sport discipline
                  </Text>
                </Inline>

                <Inline space={2} verticalSpace={2} wrap role="group" aria-label="Sport discipline">
                  <Button
                    size="sm"
                    variant={selectedDiscipline === 'all' ? 'primary' : 'tertiary'}
                    aria-pressed={selectedDiscipline === 'all'}
                    onClick={() => setSelectedDiscipline('all')}
                    className="min-h-9"
                  >
                    All sports
                  </Button>
                  {availableDisciplines.map((discipline) => {
                    const meta = sportDisciplineMeta[discipline]
                    const isActive = selectedDiscipline === discipline
                    return (
                      <Button
                        key={discipline}
                        size="sm"
                        variant={isActive ? 'primary' : 'tertiary'}
                        aria-pressed={isActive}
                        onClick={() => setSelectedDiscipline(discipline)}
                        className="min-h-9"
                      >
                        {meta.label}
                      </Button>
                    )
                  })}
                </Inline>
              </Stack>

              <Grid columns={{ mobile: 1, tablet: 3 }} space={4}>
                <Input
                  label="Search courts or venues"
                  placeholder="e.g. ARENA-C01, Clay, Padel..."
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  prefix={<SearchIcon className="size-4" />}
                />
                <Select
                  label="Court surface"
                  options={surfaceOptions}
                  value={selectedSurface}
                  onValueChange={(value) =>
                    setSelectedSurface((value as 'all' | CourtSurfaceType) ?? 'all')
                  }
                />
                <DatePicker
                  label="Match date"
                  value={matchDate}
                  minDate={minDate}
                  onChange={setMatchDate}
                />
              </Grid>
            </Stack>
          </Card.Content>
        </Card>

        <Grid columns={{ mobile: 1, desktop: 3 }} space={6}>
          <Stack space={4} className="lg:col-span-2">
            {filteredCourts.length === 0 ? (
              <EmptyState
                icon={<Icon icon={SearchIcon} size="lg" tone="muted" />}
                title="No courts match your filters"
                description="Try selecting a different sport discipline, surface type, or search keyword."
                action={
                  <Button variant="secondary" onClick={handleResetFilters} className="min-h-9">
                    Clear filters
                  </Button>
                }
              />
            ) : (
              filteredCourts.map((court) => {
                const disciplineMeta = sportDisciplineMeta[court.discipline]
                const surfaceMeta = courtSurfaceMeta[court.surface]
                const openCount = court.resolvedSlots.filter(
                  (slot) => courtSlotStatusMeta[slot.status].bookable,
                ).length

                return (
                  <Card
                    key={court.id}
                    as="article"
                    variant="elevated"
                    className="motion-safe:transition-colors"
                  >
                    <Card.Header className="border-b border-am-border">
                      <Stack
                        direction={{ mobile: 'column', tablet: 'row' }}
                        align="start"
                        justify="between"
                        space={3}
                      >
                        <Stack space={1.5}>
                          <Inline space={2} verticalSpace={1.5} wrap align="center">
                            <Badge tone={disciplineMeta.tone}>{disciplineMeta.label}</Badge>
                            <Badge tone={surfaceMeta.tone} appearance="outline">
                              {surfaceMeta.label}
                            </Badge>
                            <Badge tone="neutral">
                              {(court.indoor ?? surfaceMeta.indoorPreferred) ? 'Indoor' : 'Outdoor'}
                            </Badge>
                          </Inline>

                          <Card.Title as="h3">{court.courtIdentifier}</Card.Title>
                          <Card.Description>
                            {court.resolvedVenueName} · {disciplineMeta.playersPerSide}v
                            {disciplineMeta.playersPerSide} format
                            {court.lightingIncluded ? ' · Floodlights included' : ''}
                          </Card.Description>
                        </Stack>

                        <Stack align="end" space={1} className="shrink-0">
                          <Text variant="body" className="text-xl font-bold tabular-nums">
                            {formatSportsCurrency(court.hourlyRate)}
                            <Span className="text-xs font-normal text-am-muted"> / hour</Span>
                          </Text>
                          <Badge tone={openCount > 0 ? 'success' : 'neutral'}>
                            {openCount} open {openCount === 1 ? 'slot' : 'slots'}
                          </Badge>
                        </Stack>
                      </Stack>
                    </Card.Header>

                    <Card.Content className="pt-4">
                      <Stack space={2.5}>
                        <Text variant="caption" className="font-semibold text-am-foreground">
                          Select a time slot
                        </Text>

                        <Grid columns={{ mobile: 2, tablet: 4 }} space={2}>
                          {court.resolvedSlots.map((slot) => {
                            const slotMeta = courtSlotStatusMeta[slot.status]
                            const isSelected =
                              selectedCourtId === court.id && selectedSlotId === slot.id
                            return (
                              <Button
                                key={slot.id}
                                size="sm"
                                variant={isSelected ? 'primary' : 'tertiary'}
                                disabled={!slotMeta.bookable}
                                aria-pressed={isSelected}
                                aria-label={`${court.courtIdentifier} ${slot.timeSlot} (${slotMeta.label})`}
                                onClick={() =>
                                  handleSelectSlot(court.id, slot, court.courtIdentifier)
                                }
                                className={cn(
                                  'min-h-9 h-auto flex-col items-start gap-0.5 py-2 text-left tabular-nums',
                                  isSelected && 'ring-2 ring-am-primary/25',
                                )}
                              >
                                <Span className="font-semibold">{slot.timeSlot}</Span>
                                <Span
                                  className={cn(
                                    'text-[11px] font-medium',
                                    isSelected ? 'text-am-primary-fg/90' : 'text-am-muted',
                                  )}
                                >
                                  {slotMeta.label}
                                </Span>
                              </Button>
                            )
                          })}
                        </Grid>
                      </Stack>
                    </Card.Content>
                  </Card>
                )
              })
            )}
          </Stack>

          <Box>
            <Card as="div" variant="outlined" className="sticky top-4">
              <Card.Header className="border-b border-am-border">
                <Inline align="center" space={2}>
                  <Icon icon={QrCodeIcon} size="sm" tone="primary" />
                  <Card.Title as="h3">Reservation Summary</Card.Title>
                </Inline>
                <Card.Description>
                  Configure duration, add-ons, and generate your QR check-in pass.
                </Card.Description>
              </Card.Header>

              <Card.Content className="pt-4">
                {confirmedBooking ? (
                  <Stack space={4}>
                    <Alert
                      tone="success"
                      title={`Booking confirmed: ${confirmedBooking.reservationCode}`}
                    >
                      {confirmedBooking.courtIdentifier} on {confirmedBooking.matchDate} at{' '}
                      {confirmedBooking.timeSlot} ({confirmedBooking.durationMinutes} min).
                    </Alert>

                    <Box
                      padding={3}
                      background="muted"
                      radius="md"
                      className="border border-am-border"
                    >
                      <Stack space={1.5}>
                        <Text variant="caption" className="font-semibold text-am-foreground">
                          Reservation Summary
                        </Text>
                        <pre className="whitespace-pre-wrap font-sans text-xs text-am-foreground tabular-nums">
                          {confirmedBooking.summaryText}
                        </pre>
                      </Stack>
                    </Box>

                    <Box
                      padding={3}
                      background="muted"
                      radius="md"
                      className="border border-am-border"
                    >
                      <Stack space={1.5}>
                        <Inline align="center" space={1.5}>
                          <Icon icon={QrCodeIcon} size="xs" tone="primary" />
                          <Text variant="caption" className="font-semibold text-am-foreground">
                            QR Check-In Payload
                          </Text>
                        </Inline>
                        <code className="block break-all text-xs text-am-muted">
                          {confirmedBooking.qrPayload}
                        </code>
                      </Stack>
                    </Box>

                    <Stack space={2}>
                      <Inline space={2} verticalSpace={2} wrap>
                        <CopyButton
                          value={confirmedBooking.summaryText}
                          label="Copy booking summary"
                          copiedLabel="Summary copied"
                          className="min-h-9"
                        />
                        <CopyButton
                          value={confirmedBooking.qrPayload}
                          label="Copy QR payload"
                          copiedLabel="Payload copied"
                          variant="tertiary"
                          className="min-h-9"
                        />
                      </Inline>

                      {confirmedBooking.whatsappUrl ? (
                        <a
                          href={confirmedBooking.whatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-9 items-center justify-center gap-2 rounded-am-md border border-am-border bg-am-secondary px-4 py-2 text-sm font-semibold text-am-secondary-fg transition-colors hover:bg-am-secondary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus"
                        >
                          <Icon icon={WhatsAppIcon} size="sm" />
                          <span>Share via WhatsApp</span>
                        </a>
                      ) : null}

                      <Button
                        variant="tertiary"
                        onClick={handleUndoBooking}
                        startIcon={<RefreshCwIcon className="size-4" />}
                        className="min-h-9 w-full"
                      >
                        Cancel or change slot
                      </Button>
                    </Stack>
                  </Stack>
                ) : !selectedCourt || !selectedSlot ? (
                  <Stack space={4}>
                    <Box
                      padding={4}
                      background="muted"
                      radius="md"
                      className="border border-dashed border-am-border"
                    >
                      <Stack space={2}>
                        <Inline align="center" space={1.5}>
                          <Icon icon={SparklesIcon} size="sm" tone="primary" />
                          <Text variant="body-small" className="font-semibold">
                            Quick Start
                          </Text>
                        </Inline>
                        <Text variant="body-small" color="muted">
                          Choose any open time slot on the court cards to preview pricing, add
                          equipment, and lock in your court pass.
                        </Text>
                        {metrics.openSlots > 0 ? (
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={handlePickFirstAvailableSlot}
                            className="min-h-9 self-start"
                          >
                            Select next open slot
                          </Button>
                        ) : null}
                      </Stack>
                    </Box>
                  </Stack>
                ) : (
                  <form onSubmit={handleConfirm} noValidate>
                    <Stack space={4}>
                      <Box padding={3} background="muted" radius="md">
                        <Stack space={1}>
                          <Stack direction="row" align="center" justify="between" space={2}>
                            <Text variant="body-small" className="font-semibold">
                              {selectedCourt.courtIdentifier}
                            </Text>
                            <Badge tone={sportDisciplineMeta[selectedCourt.discipline].tone}>
                              {sportDisciplineMeta[selectedCourt.discipline].label}
                            </Badge>
                          </Stack>
                          <Text variant="caption" color="muted" className="tabular-nums">
                            {matchDate ?? defaultDate} · {selectedSlot.timeSlot} ·{' '}
                            {courtSurfaceMeta[selectedCourt.surface].label}
                          </Text>
                        </Stack>
                      </Box>

                      <Stack space={1.5}>
                        <Text variant="caption" className="font-semibold text-am-foreground">
                          Duration
                        </Text>
                        <Inline space={2} role="group" aria-label="Match duration">
                          {DURATION_OPTIONS.map((minutes) => {
                            const isActive = durationMinutes === minutes
                            return (
                              <Button
                                key={minutes}
                                size="sm"
                                variant={isActive ? 'primary' : 'tertiary'}
                                aria-pressed={isActive}
                                onClick={() => setDurationMinutes(minutes)}
                                className="min-h-9 flex-1 tabular-nums"
                              >
                                {minutes} min
                              </Button>
                            )
                          })}
                        </Inline>
                      </Stack>

                      {addOns.length > 0 ? (
                        <Stack space={1.5}>
                          <Text variant="caption" className="font-semibold text-am-foreground">
                            Equipment & lighting add-ons
                          </Text>
                          <Stack space={1}>
                            {addOns.map((addOn) => (
                              <Checkbox
                                key={addOn.id}
                                label={
                                  <Span className="flex w-full items-center justify-between gap-2">
                                    <Span>{addOn.name}</Span>
                                    <Span className="text-xs font-semibold text-am-muted tabular-nums">
                                      +{formatSportsCurrency(addOn.price)}
                                    </Span>
                                  </Span>
                                }
                                checked={selectedAddOnIds.includes(addOn.id)}
                                onChange={(event) =>
                                  handleToggleAddOn(addOn.id, event.target.checked)
                                }
                              />
                            ))}
                          </Stack>
                        </Stack>
                      ) : null}

                      <Input
                        label="Player or captain name"
                        required
                        placeholder="e.g. Beatriz Haddad"
                        value={playerName}
                        error={playerError}
                        onChange={(event) => {
                          setPlayerName(event.target.value)
                          if (playerError) setPlayerError(undefined)
                        }}
                        prefix={<UserIcon className="size-4" />}
                      />

                      <Box
                        padding={3}
                        background="muted"
                        radius="md"
                        className="flex items-center justify-between border border-am-border"
                      >
                        <Text variant="body-small" className="font-medium">
                          Total court fee
                        </Text>
                        <Text
                          variant="body"
                          className="text-xl font-bold text-am-primary tabular-nums"
                        >
                          {formatSportsCurrency(calculatedTotal)}
                        </Text>
                      </Box>

                      <Button
                        type="submit"
                        fullWidth
                        startIcon={<CheckCircleIcon className="size-4" />}
                        className="min-h-9"
                      >
                        Confirm court booking
                      </Button>
                    </Stack>
                  </form>
                )}
              </Card.Content>
            </Card>
          </Box>
        </Grid>

        <Box role="status" aria-live="polite" className="sr-only">
          {statusAnnouncement}
        </Box>
      </Stack>
    </Region>
  )
}

/* -------------------------------------------------------------------------- */
/* Section 2: TournamentBracketCenter                                         */
/* -------------------------------------------------------------------------- */

/**
 * Tournament progression and match scoreboard center featuring stage timeline,
 * tabbed stage filtering, inline score/status editing, and copyable match summaries.
 */
export function TournamentBracketCenter({
  tournamentName,
  tournamentPrefix = 'OPEN',
  discipline,
  currentStage,
  matches: initialMatches,
  whatsappPhone,
  title = 'Tournament Brackets & Match Scoreboard',
  description = 'Track tournament stage milestones, filter fixtures, and audit or update live match scores.',
  onUpdateMatch,
  className,
}: TournamentBracketCenterProps) {
  const [matches, setMatches] = useState<readonly TournamentMatchItem[]>(initialMatches)
  const [activeTab, setActiveTab] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<'all' | MatchResultStatus>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [editingMatchId, setEditingMatchId] = useState<string | null>(null)
  const [draftScore, setDraftScore] = useState('')
  const [draftStatus, setDraftStatus] = useState<MatchResultStatus>('in-progress')
  const [liveNotice, setLiveNotice] = useState('')

  const disciplineMeta = sportDisciplineMeta[discipline]
  const currentStageOrder = tournamentStageMeta[currentStage].order

  const stageTimelineItems = useMemo<TimelineItem[]>(
    () =>
      ALL_TOURNAMENT_STAGES.map((stage) => {
        const meta = tournamentStageMeta[stage]
        const stageMatchCount = matches.filter((match) => match.stage === stage).length
        const status: TimelineItem['status'] =
          meta.order < currentStageOrder
            ? 'completed'
            : meta.order === currentStageOrder
              ? 'current'
              : 'upcoming'

        return {
          id: stage,
          title: meta.label,
          status,
          timestamp: `Stage ${meta.order}`,
          description:
            stageMatchCount > 0
              ? `${stageMatchCount} scheduled ${stageMatchCount === 1 ? 'fixture' : 'fixtures'}`
              : 'Awaiting bracket seeding',
          meta: (
            <Badge tone={meta.tone} appearance="soft">
              {meta.label}
            </Badge>
          ),
        }
      }),
    [currentStageOrder, matches],
  )

  const statusOptions = useMemo<SelectOption[]>(
    () => [
      { label: 'All statuses', value: 'all' },
      ...ALL_MATCH_STATUSES.map((status) => ({
        label: matchResultStatusMeta[status].label,
        value: status,
      })),
    ],
    [],
  )

  const editStatusOptions = useMemo<SelectOption[]>(
    () =>
      ALL_MATCH_STATUSES.map((status) => ({
        label: matchResultStatusMeta[status].label,
        value: status,
      })),
    [],
  )

  const filteredMatches = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return matches.filter((match) => {
      if (activeTab === 'group-stage' && match.stage !== 'group-stage') return false
      if (
        activeTab === 'knockout-finals' &&
        match.stage !== 'knockout' &&
        match.stage !== 'finals'
      ) {
        return false
      }
      if (statusFilter !== 'all' && match.status !== statusFilter) return false
      if (!query) return true

      return (
        match.matchCode.toLowerCase().includes(query) ||
        match.homeParticipant.toLowerCase().includes(query) ||
        match.awayParticipant.toLowerCase().includes(query) ||
        match.courtIdentifier.toLowerCase().includes(query)
      )
    })
  }, [activeTab, matches, searchQuery, statusFilter])

  const handleOpenEditor = (match: TournamentMatchItem) => {
    if (editingMatchId === match.id) {
      setEditingMatchId(null)
      return
    }
    setEditingMatchId(match.id)
    setDraftScore(match.scoreline ?? '')
    setDraftStatus(match.status)
  }

  const handleSaveMatch = (match: TournamentMatchItem) => {
    const normalizedScore = draftScore.trim() ? draftScore.trim() : null
    const updated: TournamentMatchItem = {
      ...match,
      scoreline: normalizedScore,
      status: draftStatus,
    }

    setMatches((prev) => prev.map((item) => (item.id === match.id ? updated : item)))
    setEditingMatchId(null)
    setLiveNotice(
      `Updated ${match.matchCode}: ${matchResultStatusMeta[draftStatus].label}${normalizedScore ? ` (${normalizedScore})` : ''}.`,
    )
    onUpdateMatch?.(updated)
  }

  const renderMatchList = () => (
    <Stack space={4}>
      <Grid columns={{ mobile: 1, tablet: 2 }} space={4}>
        <Input
          label="Search player, team, or match code"
          placeholder="e.g. OPEN-R01-M01 or Lima..."
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
          prefix={<SearchIcon className="size-4" />}
        />
        <Select
          label="Match status"
          options={statusOptions}
          value={statusFilter}
          onValueChange={(value) => setStatusFilter((value as 'all' | MatchResultStatus) ?? 'all')}
        />
      </Grid>

      {filteredMatches.length === 0 ? (
        <EmptyState
          icon={<Icon icon={FlagIcon} size="lg" tone="muted" />}
          title="No matches found in this view"
          description="Adjust the stage tab, status filter, or participant search."
          compact
          action={
            <Button
              variant="secondary"
              size="sm"
              className="min-h-9"
              onClick={() => {
                setActiveTab('all')
                setStatusFilter('all')
                setSearchQuery('')
              }}
            >
              Show all fixtures
            </Button>
          }
        />
      ) : (
        <Grid columns={{ mobile: 1, tablet: 2 }} space={4}>
          {filteredMatches.map((match, index) => {
            const resolvedMatchCode =
              match.matchCode ||
              formatTournamentMatchCode(
                tournamentPrefix,
                match.roundNumber ?? 1,
                match.matchNumber ?? index + 1,
              )
            const stageMeta = tournamentStageMeta[match.stage]
            const resultMeta = matchResultStatusMeta[match.status]
            const summaryText = buildTournamentMatchSummary({
              ...match,
              matchCode: resolvedMatchCode,
            })
            const whatsappUrl = whatsappPhone
              ? buildSportsWhatsAppUrl(whatsappPhone, summaryText)
              : undefined
            const isEditing = editingMatchId === match.id

            return (
              <Card key={match.id} as="article" variant="elevated">
                <Card.Header className="border-b border-am-border">
                  <Stack space={2}>
                    <Stack direction="row" align="center" justify="between" space={2} wrap>
                      <Inline align="center" space={2} wrap>
                        <Badge tone={stageMeta.tone}>{stageMeta.label}</Badge>
                        <Badge tone={resultMeta.tone}>{resultMeta.label}</Badge>
                      </Inline>
                      <Text variant="caption" color="muted" className="font-mono tabular-nums">
                        {resolvedMatchCode}
                      </Text>
                    </Stack>

                    <Card.Title as="h3">
                      {match.homeParticipant} vs {match.awayParticipant}
                    </Card.Title>
                    <Card.Description>
                      {match.courtIdentifier}
                      {match.scheduledTime ? ` · ${match.scheduledTime}` : ''}
                    </Card.Description>
                  </Stack>
                </Card.Header>

                <Card.Content className="pt-4">
                  <Stack space={3}>
                    <Box
                      padding={3}
                      background="muted"
                      radius="md"
                      className="flex items-center justify-between gap-3"
                    >
                      <Inline align="center" space={2}>
                        <Icon icon={AwardIcon} size="sm" tone="primary" />
                        <Text variant="caption" color="muted">
                          Scoreboard
                        </Text>
                      </Inline>
                      <Text variant="body" className="font-semibold tabular-nums">
                        {match.scoreline ?? 'Pending'}
                      </Text>
                    </Box>

                    {isEditing ? (
                      <Box
                        padding={3}
                        radius="md"
                        className="border border-am-primary/40 bg-am-surface"
                      >
                        <Stack space={3}>
                          <Select
                            label={`Update status (${resolvedMatchCode})`}
                            options={editStatusOptions}
                            value={draftStatus}
                            onValueChange={(value) =>
                              setDraftStatus((value as MatchResultStatus) ?? match.status)
                            }
                          />
                          <Input
                            label={`Update score (${resolvedMatchCode})`}
                            placeholder="e.g. 6-4, 7-6(4)"
                            value={draftScore}
                            onChange={(event) => setDraftScore(event.target.value)}
                          />
                          <Inline space={2} wrap>
                            <Button
                              size="sm"
                              onClick={() => handleSaveMatch(match)}
                              className="min-h-9"
                            >
                              Save match update
                            </Button>
                            <Button
                              size="sm"
                              variant="tertiary"
                              onClick={() => setEditingMatchId(null)}
                              className="min-h-9"
                            >
                              Cancel
                            </Button>
                          </Inline>
                        </Stack>
                      </Box>
                    ) : null}
                  </Stack>
                </Card.Content>

                <Card.Footer className="justify-between">
                  <Inline space={2} wrap>
                    <Button
                      size="sm"
                      variant={isEditing ? 'secondary' : 'tertiary'}
                      aria-expanded={isEditing}
                      onClick={() => handleOpenEditor(match)}
                      className="min-h-9"
                    >
                      {isEditing ? 'Close editor' : 'Update score'}
                    </Button>
                    <CopyButton
                      value={summaryText}
                      label="Copy match summary"
                      copiedLabel="Copied"
                      variant="tertiary"
                      className="min-h-9"
                    />
                  </Inline>

                  {whatsappUrl ? (
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-am-md px-3 py-1.5 text-xs font-semibold text-am-primary transition-colors hover:bg-am-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus"
                    >
                      <Icon icon={WhatsAppIcon} size="xs" />
                      <span>Notify captains</span>
                    </a>
                  ) : null}
                </Card.Footer>
              </Card>
            )
          })}
        </Grid>
      )}
    </Stack>
  )

  const tabItems: TabItem[] = [
    {
      value: 'all',
      label: `All Matches (${matches.length})`,
      content: renderMatchList(),
    },
    {
      value: 'group-stage',
      label: 'Group Stage',
      content: renderMatchList(),
    },
    {
      value: 'knockout-finals',
      label: 'Knockout & Finals',
      content: renderMatchList(),
    },
    {
      value: 'stages',
      label: 'Stage Roadmap',
      content: (
        <Timeline
          items={stageTimelineItems}
          variant="milestone"
          ariaLabel={`${tournamentName} stage milestones`}
        />
      ),
    },
  ]

  return (
    <Region aria-label={title} className={cn('w-full', className)}>
      <Stack space={6}>
        <LandmarkHeader className="flex flex-col gap-4 border-b border-am-border pb-4 sm:flex-row sm:items-end sm:justify-between">
          <Stack space={1}>
            <Inline align="center" space={2}>
              <Icon icon={TrophyIcon} size="md" tone="primary" />
              <Text variant="eyebrow" color="muted">
                {tournamentName}
              </Text>
            </Inline>
            <Heading level={2} variant="title-2">
              {title}
            </Heading>
            <Text variant="body-small" color="muted">
              {description}
            </Text>
          </Stack>

          <Inline space={2} wrap>
            <Badge tone={disciplineMeta.tone}>{disciplineMeta.label}</Badge>
            <Badge tone={tournamentStageMeta[currentStage].tone} appearance="outline">
              {tournamentStageMeta[currentStage].label}
            </Badge>
          </Inline>
        </LandmarkHeader>

        {liveNotice ? (
          <Alert tone="success" title="Match scoreboard updated">
            {liveNotice}
          </Alert>
        ) : null}

        <Card variant="outlined">
          <Card.Header>
            <Card.Title as="h3">Tournament Stage Progression</Card.Title>
            <Card.Description>
              Live progression from registration through championship finals.
            </Card.Description>
          </Card.Header>
          <Card.Content>
            <Timeline
              items={stageTimelineItems}
              orientation="horizontal"
              ariaLabel={`${tournamentName} progression`}
            />
          </Card.Content>
        </Card>

        <Tabs
          label="Tournament bracket views"
          items={tabItems}
          value={activeTab}
          onValueChange={setActiveTab}
        />
      </Stack>
    </Region>
  )
}

/* -------------------------------------------------------------------------- */
/* Section 3: VenueCheckInDesk                                                */
/* -------------------------------------------------------------------------- */

const CHECKIN_STATUS_META: Record<
  VenueCheckInStatus,
  { label: string; tone: 'neutral' | 'primary' | 'success' | 'warning' }
> = {
  'awaiting-arrival': { label: 'Awaiting Arrival', tone: 'neutral' },
  'checked-in': { label: 'Checked In', tone: 'success' },
  'weather-hold': { label: 'Weather Hold', tone: 'warning' },
  completed: { label: 'Completed', tone: 'primary' },
}

/**
 * Venue reception check-in desk and court operations panel for validating
 * reservation codes or QR payloads, managing player arrivals, and handling weather holds.
 */
export function VenueCheckInDesk({
  venueName = 'Ametista Sports Complex',
  reservations: initialReservations,
  onCheckIn,
  onToggleWeatherHold,
  title = 'Court Check-In & Operations Desk',
  description = 'Validate player reservation codes or QR JSON payloads and track real-time court turnovers.',
  className,
}: VenueCheckInDeskProps) {
  const [reservations, setReservations] =
    useState<readonly VenueReservationRecord[]>(initialReservations)
  const [codeInput, setCodeInput] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [disciplineFilter, setDisciplineFilter] = useState<'all' | SportDiscipline>('all')
  const [feedback, setFeedback] = useState<{
    tone: 'success' | 'warning' | 'danger' | 'info'
    title: string
    message: string
  } | null>(null)

  const disciplineOptions = useMemo<SelectOption[]>(
    () => [
      { label: 'All sports', value: 'all' },
      ...ALL_DISCIPLINES.map((discipline) => ({
        label: sportDisciplineMeta[discipline].label,
        value: discipline,
      })),
    ],
    [],
  )

  const stats = useMemo(() => {
    const total = reservations.length
    const checkedIn = reservations.filter((item) => item.checkInStatus === 'checked-in').length
    const held = reservations.filter((item) => item.checkInStatus === 'weather-hold').length
    const occupancyPercent = total > 0 ? Math.round((checkedIn / total) * 100) : 0
    return { total, checkedIn, held, occupancyPercent }
  }, [reservations])

  const filteredReservations = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return reservations.filter((item) => {
      if (disciplineFilter !== 'all' && item.discipline !== disciplineFilter) {
        return false
      }
      if (!query) return true

      return (
        item.reservationCode.toLowerCase().includes(query) ||
        item.playerName.toLowerCase().includes(query) ||
        item.courtIdentifier.toLowerCase().includes(query)
      )
    })
  }, [disciplineFilter, reservations, searchQuery])

  const turnoverTimeline = useMemo<TimelineItem[]>(
    () =>
      reservations.map((item) => ({
        id: item.id,
        title: `${item.courtIdentifier} · ${item.playerName}`,
        timestamp: item.checkedInAt ? `Checked in ${item.checkedInAt}` : item.timeSlot,
        description: `${sportDisciplineMeta[item.discipline].label} (${item.durationMinutes} min) · ${item.reservationCode}`,
        status:
          item.checkInStatus === 'checked-in' || item.checkInStatus === 'completed'
            ? 'completed'
            : item.checkInStatus === 'weather-hold'
              ? 'error'
              : 'current',
        meta: (
          <Badge tone={CHECKIN_STATUS_META[item.checkInStatus].tone}>
            {CHECKIN_STATUS_META[item.checkInStatus].label}
          </Badge>
        ),
      })),
    [reservations],
  )

  const extractReservationCode = (rawInput: string): string => {
    const trimmed = rawInput.trim()
    if (trimmed.startsWith('{')) {
      try {
        const parsed = JSON.parse(trimmed) as { code?: unknown }
        if (typeof parsed.code === 'string') {
          return parsed.code.trim().toUpperCase()
        }
      } catch {
        return trimmed.toUpperCase()
      }
    }
    return trimmed.toUpperCase()
  }

  const handleToggleCheckIn = (reservation: VenueReservationRecord) => {
    const nextStatus: VenueCheckInStatus =
      reservation.checkInStatus === 'checked-in' ? 'awaiting-arrival' : 'checked-in'
    const timestamp = nextStatus === 'checked-in' ? getCurrentTimeLabel() : undefined

    setReservations((prev) =>
      prev.map((item) =>
        item.id === reservation.id
          ? { ...item, checkInStatus: nextStatus, checkedInAt: timestamp }
          : item,
      ),
    )

    if (nextStatus === 'checked-in') {
      setFeedback({
        tone: 'success',
        title: `Checked in ${reservation.reservationCode}`,
        message: `${reservation.playerName} is cleared for ${reservation.courtIdentifier}.`,
      })
      onCheckIn?.(reservation.reservationCode)
    } else {
      setFeedback({
        tone: 'info',
        title: `Check-in reverted for ${reservation.reservationCode}`,
        message: `${reservation.courtIdentifier} returned to awaiting arrival.`,
      })
    }
  }

  const handleToggleWeatherHold = (reservation: VenueReservationRecord) => {
    const nextHeld = reservation.checkInStatus !== 'weather-hold'
    setReservations((prev) =>
      prev.map((item) =>
        item.id === reservation.id
          ? {
              ...item,
              checkInStatus: nextHeld ? 'weather-hold' : 'awaiting-arrival',
            }
          : item,
      ),
    )

    setFeedback({
      tone: nextHeld ? 'warning' : 'success',
      title: nextHeld
        ? `Weather hold active on ${reservation.courtIdentifier}`
        : `Play resumed on ${reservation.courtIdentifier}`,
      message: nextHeld
        ? `Reservation ${reservation.reservationCode} placed on weather hold.`
        : `Reservation ${reservation.reservationCode} cleared to resume.`,
    })
    onToggleWeatherHold?.(reservation.reservationCode, nextHeld)
  }

  const handleValidateSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    const code = extractReservationCode(codeInput)
    if (!code) {
      setFeedback({
        tone: 'warning',
        title: 'Reservation code required',
        message: 'Enter a reservation code (e.g. SP-9042) or paste a QR JSON payload.',
      })
      return
    }

    const found = reservations.find((item) => item.reservationCode.toUpperCase() === code)
    if (!found) {
      setFeedback({
        tone: 'danger',
        title: `Reservation ${code} not found`,
        message: 'Verify the reservation code or check the selected venue schedule.',
      })
      return
    }

    if (found.checkInStatus === 'weather-hold') {
      setFeedback({
        tone: 'warning',
        title: `${found.courtIdentifier} is on weather hold`,
        message: `Clear the weather hold for ${found.reservationCode} before checking in ${found.playerName}.`,
      })
      return
    }

    if (found.checkInStatus === 'checked-in') {
      setFeedback({
        tone: 'info',
        title: `${found.reservationCode} already checked in`,
        message: `${found.playerName} checked in${found.checkedInAt ? ` at ${found.checkedInAt}` : ''}.`,
      })
      return
    }

    handleToggleCheckIn(found)
    setCodeInput('')
  }

  return (
    <Region aria-label={title} className={cn('w-full', className)}>
      <Stack space={6}>
        <LandmarkHeader className="flex flex-col gap-4 border-b border-am-border pb-4 sm:flex-row sm:items-end sm:justify-between">
          <Stack space={1}>
            <Inline align="center" space={2}>
              <Icon icon={ShieldCheckIcon} size="md" tone="primary" />
              <Text variant="eyebrow" color="muted">
                {venueName}
              </Text>
            </Inline>
            <Heading level={2} variant="title-2">
              {title}
            </Heading>
            <Text variant="body-small" color="muted">
              {description}
            </Text>
          </Stack>

          <Badge tone="primary" className="tabular-nums">
            {stats.occupancyPercent}% checked in
          </Badge>
        </LandmarkHeader>

        <Grid columns={{ mobile: 1, tablet: 3 }} space={4}>
          <DataCard
            title="Scheduled Reservations"
            value={stats.total}
            description="Active reservations for current shift"
            headingLevel="h3"
            icon={<Icon icon={CalendarIcon} size="sm" tone="primary" />}
          />
          <DataCard
            title="Checked-In Players"
            value={stats.checkedIn}
            description="Cleared onto assigned courts"
            headingLevel="h3"
            icon={<Icon icon={UsersIcon} size="sm" tone="success" />}
          />
          <DataCard
            title="Weather Holds"
            value={stats.held}
            description="Courts temporarily paused"
            headingLevel="h3"
            icon={<Icon icon={TimerIcon} size="sm" tone="warning" />}
          />
        </Grid>

        <Card variant="outlined">
          <Card.Content className="pt-4 sm:pt-5">
            <Stack space={4}>
              <form onSubmit={handleValidateSubmit} noValidate>
                <Stack direction={{ mobile: 'column', tablet: 'row' }} align="end" space={3}>
                  <Box className="w-full flex-1">
                    <Input
                      label="Validate reservation code or QR payload"
                      placeholder="e.g. SP-9042 or paste QR JSON"
                      value={codeInput}
                      onChange={(event) => setCodeInput(event.target.value)}
                      prefix={<QrCodeIcon className="size-4" />}
                    />
                  </Box>
                  <Button type="submit" className="min-h-9 shrink-0">
                    Validate & check in
                  </Button>
                </Stack>
              </form>

              {feedback ? (
                <Alert tone={feedback.tone} title={feedback.title}>
                  {feedback.message}
                </Alert>
              ) : null}
            </Stack>
          </Card.Content>
        </Card>

        <Grid columns={{ mobile: 1, desktop: 3 }} space={6}>
          <Stack space={4} className="lg:col-span-2">
            <Grid columns={{ mobile: 1, tablet: 2 }} space={4}>
              <Input
                label="Filter reservations by player or court"
                placeholder="Search player, code, or court..."
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                prefix={<SearchIcon className="size-4" />}
              />
              <Select
                label="Filter by sport"
                options={disciplineOptions}
                value={disciplineFilter}
                onValueChange={(value) =>
                  setDisciplineFilter((value as 'all' | SportDiscipline) ?? 'all')
                }
              />
            </Grid>

            {filteredReservations.length === 0 ? (
              <EmptyState
                icon={<Icon icon={ActivityIcon} size="lg" tone="muted" />}
                title="No matching court reservations"
                description="Reset filters to view all scheduled venue reservations."
                compact
                action={
                  <Button
                    variant="secondary"
                    size="sm"
                    className="min-h-9"
                    onClick={() => {
                      setSearchQuery('')
                      setDisciplineFilter('all')
                    }}
                  >
                    Reset filters
                  </Button>
                }
              />
            ) : (
              filteredReservations.map((reservation) => {
                const disciplineMeta = sportDisciplineMeta[reservation.discipline]
                const surfaceMeta = courtSurfaceMeta[reservation.surface]
                const statusMeta = CHECKIN_STATUS_META[reservation.checkInStatus]
                const qrPayload = buildCourtCheckInPayload({
                  reservationCode: reservation.reservationCode,
                  venueName: reservation.venueName,
                  courtIdentifier: reservation.courtIdentifier,
                  discipline: reservation.discipline,
                  matchDate: reservation.matchDate,
                  timeSlot: reservation.timeSlot,
                  playerName: reservation.playerName,
                })

                return (
                  <Card key={reservation.id} as="article" variant="elevated">
                    <Card.Header className="border-b border-am-border">
                      <Stack
                        direction={{ mobile: 'column', tablet: 'row' }}
                        justify="between"
                        align="start"
                        space={2}
                      >
                        <Stack space={1.5}>
                          <Inline space={2} verticalSpace={1.5} wrap>
                            <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
                            <Badge tone={disciplineMeta.tone}>{disciplineMeta.label}</Badge>
                            <Badge tone={surfaceMeta.tone} appearance="outline">
                              {surfaceMeta.label}
                            </Badge>
                          </Inline>
                          <Card.Title as="h3">
                            {reservation.playerName} · {reservation.reservationCode}
                          </Card.Title>
                          <Card.Description>
                            {reservation.courtIdentifier} · {reservation.matchDate} at{' '}
                            {reservation.timeSlot} ({reservation.durationMinutes} min)
                          </Card.Description>
                        </Stack>

                        <Text variant="body" className="font-semibold tabular-nums">
                          {formatSportsCurrency(reservation.totalAmount)}
                        </Text>
                      </Stack>
                    </Card.Header>

                    <Card.Footer className="justify-between">
                      <Inline space={2} wrap>
                        <Button
                          size="sm"
                          variant={
                            reservation.checkInStatus === 'checked-in' ? 'secondary' : 'primary'
                          }
                          disabled={reservation.checkInStatus === 'weather-hold'}
                          onClick={() => handleToggleCheckIn(reservation)}
                          className="min-h-9"
                        >
                          {reservation.checkInStatus === 'checked-in'
                            ? 'Undo check-in'
                            : 'Check in player'}
                        </Button>
                        <Button
                          size="sm"
                          variant="tertiary"
                          onClick={() => handleToggleWeatherHold(reservation)}
                          className="min-h-9"
                        >
                          {reservation.checkInStatus === 'weather-hold'
                            ? 'Resume play'
                            : 'Weather hold'}
                        </Button>
                      </Inline>

                      <CopyButton
                        value={qrPayload}
                        label="Copy QR payload"
                        copiedLabel="Copied"
                        variant="tertiary"
                        className="min-h-9"
                      />
                    </Card.Footer>
                  </Card>
                )
              })
            )}
          </Stack>

          <Box>
            <Card as="div" variant="outlined">
              <Card.Header>
                <Card.Title as="h3">Court Turnover Feed</Card.Title>
                <Card.Description>
                  Chronological shift log of player arrivals and holds.
                </Card.Description>
              </Card.Header>
              <Card.Content>
                <Timeline
                  items={turnoverTimeline}
                  variant="compact"
                  ariaLabel="Court turnover timeline"
                />
              </Card.Content>
            </Card>
          </Box>
        </Grid>
      </Stack>
    </Region>
  )
}
