import { useId, useMemo, useState } from 'react'
import { Alert } from '../../components/alert/alert'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card } from '../../components/card/card'
import { CopyButton } from '../../components/copy-button/copy-button'
import { DataCard } from '../../components/data-card/data-card'
import { Divider } from '../../components/divider/divider'
import { EmptyState } from '../../components/empty-state/empty-state'
import {
  AlertCircleIcon,
  ArrowRightIcon,
  CalendarIcon,
  CheckCircleIcon,
  ClockIcon,
  DiscIcon,
  DollarSignIcon,
  FileCheckIcon,
  HeadphonesIcon,
  LayersIcon,
  MicIcon,
  MinusIcon,
  MusicIcon,
  PercentIcon,
  PlusIcon,
  RadioIcon,
  SearchIcon,
  SendIcon,
  SlidersIcon,
  SparklesIcon,
  TrashIcon,
  UserIcon,
  UsersIcon,
  WhatsAppIcon,
} from '../../components/icon'
import { Input } from '../../components/input/input'
import { Progress } from '../../components/progress/progress'
import { Select, type SelectOption } from '../../components/select/select'
import { Switch } from '../../components/switch/switch'
import { Tabs, type TabItem } from '../../components/tabs/tabs'
import { Timeline, type TimelineItem } from '../../components/timeline/timeline'
import {
  buildMusicContactUrl,
  buildReleaseSummaryText,
  buildStudioBookingPayload,
  buildStudioQuoteMessage,
  calculateStudioSessionTotal,
  formatIsrcCode,
  formatMusicCurrency,
  formatTrackDuration,
  releaseFormatMeta,
  releaseStatusMeta,
  studioBookingStatusMeta,
  studioRoomTypeMeta,
  validateRoyaltySplits,
  type MusicRightsRole,
  type ReleaseDistributionStatus,
  type ReleaseFormat,
  type RoyaltySplitParticipant,
  type StudioBookingPayloadInput,
  type StudioBookingStatus,
  type StudioQuoteSummary,
  type StudioRoomType,
} from '../../domains/music'
import { cn } from '../../lib/cn'
import {
  Article,
  Box,
  DescriptionDetails,
  DescriptionList,
  DescriptionTerm,
  Grid,
  Heading,
  Inline,
  LandmarkHeader,
  ListItem,
  OrderedList,
  Region,
  Span,
  Stack,
  Text,
} from '../../primitives'

export interface StudioRoomOption {
  id: string
  name: string
  roomType: StudioRoomType
  hourlyRate: number
  engineerFee: number
  capacityLabel: string
  consoleSpec: string
  highlights?: readonly string[]
  availableSlots?: readonly string[]
}

export interface StudioBookingRecord extends StudioBookingPayloadInput {
  id: string
  timeSlot: string
  totalAmount: number
}

export interface StudioBookingSubmission {
  booking: StudioBookingRecord
  payloadJson: string
  quoteSummary: StudioQuoteSummary
  quoteMessage: string
  contactUrl?: string
}

export interface StudioBookingPlannerProps {
  studioName: string
  rooms: readonly StudioRoomOption[]
  initialBookings?: readonly StudioBookingRecord[]
  defaultRoomId?: string
  defaultDate?: string
  defaultDurationHours?: number
  whatsappPhone?: string
  currency?: string
  locale?: string
  title?: string
  subtitle?: string
  onBookSession?: (submission: StudioBookingSubmission) => void
  onBookingStatusChange?: (bookingId: string, nextStatus: StudioBookingStatus) => void
  className?: string
}

export interface ReleaseTrackItem {
  id: string
  title: string
  isrc: string
  durationSeconds: number
  bpm?: number
  explicit?: boolean
}

export interface MusicReleaseItem {
  id: string
  releaseTitle: string
  artistName: string
  format: ReleaseFormat
  status: ReleaseDistributionStatus
  isrc: string
  releaseDate: string
  trackCount: number
  totalDurationSeconds: number
  upc?: string
  primaryGenre?: string
  distributors?: readonly string[]
  tracks: readonly ReleaseTrackItem[]
}

export interface ReleaseDistributionPipelineProps {
  releases: readonly MusicReleaseItem[]
  defaultReleaseId?: string
  title?: string
  subtitle?: string
  onAdvanceStage?: (releaseId: string, nextStatus: ReleaseDistributionStatus) => void
  onStatusChange?: (releaseId: string, nextStatus: ReleaseDistributionStatus) => void
  onAddTrack?: (releaseId: string, track: ReleaseTrackItem) => void
  className?: string
}

export interface RoyaltySplitItem extends RoyaltySplitParticipant {
  id: string
}

export interface RoyaltySplitResult {
  releaseTitle: string
  poolAmount: number
  participants: readonly RoyaltySplitItem[]
  totalPercent: number
  valid: boolean
}

export interface RoyaltySplitCalculatorProps {
  releaseTitle?: string
  initialParticipants?: readonly RoyaltySplitItem[]
  defaultPoolAmount?: number
  currency?: string
  locale?: string
  title?: string
  subtitle?: string
  onSaveSplits?: (result: RoyaltySplitResult) => void
  className?: string
}

const DEFAULT_SESSION_SLOTS = ['09:00', '13:00', '17:00', '20:00'] as const
const DURATION_PRESETS = [2, 4, 6, 8] as const

const RELEASE_STAGE_ORDER: readonly ReleaseDistributionStatus[] = [
  'draft',
  'mastering',
  'submitted',
  'scheduled',
  'live',
]

const RELEASE_STAGE_DESCRIPTIONS: Record<ReleaseDistributionStatus, string> = {
  draft: 'Metadata, cover artwork, and ISRC assignments are being prepared.',
  mastering: 'Final 24-bit WAV masters and loudness targets are under review.',
  submitted: 'Audio package and DDEX feed delivered to streaming DSP partners.',
  scheduled: 'Approved by DSPs and queued for street-date unlock.',
  live: 'Streaming and downloadable worldwide across connected stores.',
  takedown: 'Distribution paused or removed from DSP storefronts.',
}

const MUSIC_RIGHTS_ROLE_OPTIONS: readonly SelectOption[] = [
  { label: 'Composer', value: 'composer' },
  { label: 'Lyricist', value: 'lyricist' },
  { label: 'Producer', value: 'producer' },
  { label: 'Performer', value: 'performer' },
  { label: 'Publisher', value: 'publisher' },
]

const RIGHTS_ROLE_LABELS: Record<MusicRightsRole, string> = {
  composer: 'Composer',
  lyricist: 'Lyricist',
  producer: 'Producer',
  performer: 'Performer',
  publisher: 'Publisher',
}

function renderRoomTypeIcon(roomType: StudioRoomType) {
  switch (roomType) {
    case 'recording':
      return <MicIcon aria-hidden="true" className="size-4 text-am-primary" />
    case 'mixing':
      return <SlidersIcon aria-hidden="true" className="size-4 text-am-success" />
    case 'mastering':
      return <HeadphonesIcon aria-hidden="true" className="size-4 text-am-warning" />
    case 'rehearsal':
      return <MusicIcon aria-hidden="true" className="size-4 text-am-muted" />
    case 'podcast':
      return <RadioIcon aria-hidden="true" className="size-4 text-am-muted" />
  }
}

function buildBookingCode(roomType: StudioRoomType, index: number): string {
  const prefix = roomType.slice(0, 3).toUpperCase()
  return `STU-${prefix}-${String(101 + index).padStart(3, '0')}`
}

function getNextBookingStatus(status: StudioBookingStatus): StudioBookingStatus | null {
  switch (status) {
    case 'requested':
      return 'confirmed'
    case 'confirmed':
      return 'in-session'
    case 'in-session':
      return 'completed'
    default:
      return null
  }
}

function getBookingAdvanceLabel(status: StudioBookingStatus): string {
  switch (status) {
    case 'requested':
      return 'Confirm session'
    case 'confirmed':
      return 'Start session'
    case 'in-session':
      return 'Mark completed'
    default:
      return 'Update status'
  }
}

function getNextReleaseStage(status: ReleaseDistributionStatus): ReleaseDistributionStatus | null {
  const currentIndex = RELEASE_STAGE_ORDER.indexOf(status)
  if (currentIndex === -1 || currentIndex >= RELEASE_STAGE_ORDER.length - 1) {
    return null
  }
  return RELEASE_STAGE_ORDER[currentIndex + 1]
}

function buildReleaseTimelineItems(status: ReleaseDistributionStatus): TimelineItem[] {
  if (status === 'takedown') {
    return [
      {
        id: 'draft',
        title: releaseStatusMeta.draft.label,
        description: RELEASE_STAGE_DESCRIPTIONS.draft,
        status: 'completed',
      },
      {
        id: 'submitted',
        title: releaseStatusMeta.submitted.label,
        description: RELEASE_STAGE_DESCRIPTIONS.submitted,
        status: 'completed',
      },
      {
        id: 'takedown',
        title: releaseStatusMeta.takedown.label,
        description: RELEASE_STAGE_DESCRIPTIONS.takedown,
        status: 'error',
      },
    ]
  }

  const activeIndex = RELEASE_STAGE_ORDER.indexOf(status)

  return RELEASE_STAGE_ORDER.map((stage, index) => ({
    id: stage,
    title: releaseStatusMeta[stage].label,
    description: RELEASE_STAGE_DESCRIPTIONS[stage],
    status: index < activeIndex ? 'completed' : index === activeIndex ? 'current' : 'upcoming',
  }))
}

function checkFormatTrackCompliance(
  format: ReleaseFormat,
  trackCount: number,
): {
  compliant: boolean
  message: string
} {
  const rules = releaseFormatMeta[format]
  if (trackCount < rules.minTracks) {
    return {
      compliant: false,
      message: `${rules.label} requires at least ${rules.minTracks} tracks (${trackCount} added).`,
    }
  }
  if (rules.maxTracks !== null && trackCount > rules.maxTracks) {
    return {
      compliant: false,
      message: `${rules.label} supports up to ${rules.maxTracks} tracks (${trackCount} added).`,
    }
  }
  return {
    compliant: true,
    message: `${rules.label} track count verified (${trackCount} ${trackCount === 1 ? 'track' : 'tracks'}).`,
  }
}

/**
 * Interactive recording studio room catalog, live session quote estimator, and booking queue.
 * Uses `music.domain.ts` metadata, currency formatting, quote messaging, and payload builders.
 */
export function StudioBookingPlanner({
  studioName,
  rooms,
  initialBookings = [],
  defaultRoomId,
  defaultDate = '2026-12-22',
  defaultDurationHours = 4,
  whatsappPhone,
  currency = 'USD',
  locale = 'en-US',
  title = 'Studio Booking & Session Quote',
  subtitle = 'Filter acoustic rooms, configure engineer coverage, and confirm session check-in payloads.',
  onBookSession,
  onBookingStatusChange,
  className,
}: StudioBookingPlannerProps) {
  const headingId = useId()
  const [roomFilter, setRoomFilter] = useState<StudioRoomType | 'all'>('all')
  const [selectedRoomId, setSelectedRoomId] = useState<string>(defaultRoomId ?? rooms[0]?.id ?? '')
  const [artistName, setArtistName] = useState('')
  const [sessionDate, setSessionDate] = useState(defaultDate)
  const [durationHours, setDurationHours] = useState(defaultDurationHours)
  const [engineerIncluded, setEngineerIncluded] = useState(true)
  const [selectedSlot, setSelectedSlot] = useState<string>(
    rooms[0]?.availableSlots?.[0] ?? DEFAULT_SESSION_SLOTS[0],
  )
  const [bookings, setBookings] = useState<StudioBookingRecord[]>([...initialBookings])
  const [artistError, setArtistError] = useState<string | undefined>()
  const [lastSubmission, setLastSubmission] = useState<StudioBookingSubmission | null>(null)

  const roomTypesInCatalog = useMemo(() => {
    const seen = new Set<StudioRoomType>()
    for (const room of rooms) {
      seen.add(room.roomType)
    }
    return Array.from(seen)
  }, [rooms])

  const filteredRooms = useMemo(() => {
    if (roomFilter === 'all') return rooms
    return rooms.filter((room) => room.roomType === roomFilter)
  }, [roomFilter, rooms])

  const selectedRoom = useMemo(
    () => filteredRooms.find((room) => room.id === selectedRoomId) ?? filteredRooms[0],
    [filteredRooms, selectedRoomId],
  )

  const availableSlots = selectedRoom?.availableSlots?.length
    ? selectedRoom.availableSlots
    : DEFAULT_SESSION_SLOTS

  const activeSlot = availableSlots.includes(selectedSlot) ? selectedSlot : availableSlots[0]

  const safeDurationHours = Number.isFinite(durationHours) ? Math.max(1, durationHours) : 1
  const engineerFee = selectedRoom && engineerIncluded ? selectedRoom.engineerFee : 0
  const estimatedTotal = selectedRoom
    ? calculateStudioSessionTotal(safeDurationHours, selectedRoom.hourlyRate, engineerFee)
    : 0

  const quoteSummary: StudioQuoteSummary | null = useMemo(() => {
    if (!selectedRoom) return null
    return {
      studioName: `${studioName} — ${selectedRoom.name}`,
      roomType: selectedRoom.roomType,
      sessionDate,
      durationHours: safeDurationHours,
      hourlyRate: selectedRoom.hourlyRate,
      engineerFee,
      totalAmount: estimatedTotal,
    }
  }, [engineerFee, estimatedTotal, safeDurationHours, selectedRoom, sessionDate, studioName])

  const quoteMessage = useMemo(
    () => (quoteSummary ? buildStudioQuoteMessage(quoteSummary) : ''),
    [quoteSummary],
  )

  const contactUrl = useMemo(() => {
    if (!whatsappPhone || !quoteMessage) return undefined
    return buildMusicContactUrl(whatsappPhone, quoteMessage)
  }, [quoteMessage, whatsappPhone])

  const handleSelectRoom = (room: StudioRoomOption) => {
    setSelectedRoomId(room.id)
    const nextSlots = room.availableSlots?.length ? room.availableSlots : DEFAULT_SESSION_SLOTS
    setSelectedSlot(nextSlots[0])
  }

  const handleConfirmBooking = () => {
    if (!selectedRoom || !quoteSummary) return
    const trimmedArtist = artistName.trim()
    if (!trimmedArtist) {
      setArtistError('Enter the artist or project name before confirming.')
      return
    }

    setArtistError(undefined)
    const bookingCode = buildBookingCode(selectedRoom.roomType, bookings.length)
    const newBooking: StudioBookingRecord = {
      id: `booking-${bookings.length + 1}`,
      bookingCode,
      studioName: `${studioName} — ${selectedRoom.name}`,
      roomType: selectedRoom.roomType,
      status: 'confirmed',
      artistName: trimmedArtist,
      sessionDate,
      durationHours: safeDurationHours,
      engineerIncluded,
      timeSlot: activeSlot,
      totalAmount: estimatedTotal,
    }

    const payloadJson = buildStudioBookingPayload(newBooking)
    const submission: StudioBookingSubmission = {
      booking: newBooking,
      payloadJson,
      quoteSummary,
      quoteMessage,
      contactUrl,
    }

    setBookings((prev) => [newBooking, ...prev])
    setLastSubmission(submission)
    onBookSession?.(submission)
  }

  const handleStatusUpdate = (bookingId: string, nextStatus: StudioBookingStatus) => {
    setBookings((prev) =>
      prev.map((item) => (item.id === bookingId ? { ...item, status: nextStatus } : item)),
    )
    onBookingStatusChange?.(bookingId, nextStatus)
  }

  return (
    <Region
      aria-labelledby={headingId}
      className={cn(
        'rounded-am-lg border border-am-border bg-am-surface p-5 shadow-am-sm sm:p-6',
        className,
      )}
    >
      <Stack space={6}>
        <LandmarkHeader className="flex flex-col gap-3 border-b border-am-border pb-4 sm:flex-row sm:items-end sm:justify-between">
          <Stack space={1}>
            <Inline space={2} align="center">
              <Badge tone="primary">{studioName}</Badge>
              <Badge tone="neutral">{rooms.length} studio rooms</Badge>
            </Inline>
            <Heading id={headingId} level={2} variant="title-2">
              {title}
            </Heading>
            <Text variant="body-small" color="muted">
              {subtitle}
            </Text>
          </Stack>

          <Inline space={2} wrap className="shrink-0">
            <Button
              size="sm"
              variant={roomFilter === 'all' ? 'primary' : 'tertiary'}
              aria-pressed={roomFilter === 'all'}
              onClick={() => setRoomFilter('all')}
              className="min-h-9"
            >
              All rooms
            </Button>
            {roomTypesInCatalog.map((type) => (
              <Button
                key={type}
                size="sm"
                variant={roomFilter === type ? 'primary' : 'tertiary'}
                aria-pressed={roomFilter === type}
                onClick={() => setRoomFilter(type)}
                className="min-h-9"
              >
                {studioRoomTypeMeta[type].label}
              </Button>
            ))}
          </Inline>
        </LandmarkHeader>

        {rooms.length === 0 ? (
          <EmptyState
            icon={<MicIcon aria-hidden="true" className="size-6" />}
            title="No studio rooms configured"
            description="Add recording, mixing, or mastering rooms to open session bookings."
          />
        ) : (
          <Grid columns={{ mobile: 1, tablet: 1, desktop: 12 }} space={6}>
            <Box className="lg:col-span-7">
              <Stack space={4}>
                <Heading level={3} variant="title-3">
                  Available rooms
                </Heading>

                <Grid columns={{ mobile: 1, tablet: 2, desktop: 2 }} space={4}>
                  {filteredRooms.map((room) => {
                    const meta = studioRoomTypeMeta[room.roomType]
                    const isSelected = selectedRoom?.id === room.id
                    return (
                      <Card
                        key={room.id}
                        as="article"
                        variant="outlined"
                        className={cn(
                          'flex h-full flex-col justify-between motion-safe:transition-colors',
                          isSelected && 'border-am-primary ring-2 ring-am-primary/15',
                        )}
                      >
                        <Card.Header>
                          <Inline space={2} align="center" className="justify-between">
                            <Badge tone={meta.tone}>
                              {renderRoomTypeIcon(room.roomType)}
                              <span>{meta.label}</span>
                            </Badge>
                            <Span className="text-sm font-bold text-am-foreground tabular-nums">
                              {formatMusicCurrency(room.hourlyRate, locale, currency)}/h
                            </Span>
                          </Inline>
                          <Card.Title as="h3" className="mt-1">
                            {room.name}
                          </Card.Title>
                          <Card.Description>{meta.description}</Card.Description>
                        </Card.Header>

                        <Card.Content>
                          <Stack space={2}>
                            <Text variant="body-small" color="muted">
                              {room.consoleSpec}
                            </Text>
                            <Inline space={2} align="center">
                              <UsersIcon aria-hidden="true" className="size-4 text-am-muted" />
                              <Text variant="caption" color="muted">
                                {room.capacityLabel}
                              </Text>
                            </Inline>
                            {room.highlights && room.highlights.length > 0 ? (
                              <Inline space={1.5} wrap>
                                {room.highlights.map((item) => (
                                  <Badge key={item} tone="neutral">
                                    {item}
                                  </Badge>
                                ))}
                              </Inline>
                            ) : null}
                          </Stack>
                        </Card.Content>

                        <Card.Footer className="justify-between">
                          <Text variant="caption" color="muted" className="tabular-nums">
                            Engineer fee: {formatMusicCurrency(room.engineerFee, locale, currency)}
                          </Text>
                          <Button
                            size="sm"
                            variant={isSelected ? 'primary' : 'secondary'}
                            aria-pressed={isSelected}
                            onClick={() => handleSelectRoom(room)}
                            className="min-h-9"
                          >
                            {isSelected ? 'Selected' : 'Select room'}
                          </Button>
                        </Card.Footer>
                      </Card>
                    )
                  })}
                </Grid>

                {bookings.length > 0 ? (
                  <Stack space={3} className="pt-2">
                    <Heading level={3} variant="title-3">
                      Session queue ({bookings.length})
                    </Heading>
                    <Stack space={3}>
                      {bookings.map((booking) => {
                        const statusMeta = studioBookingStatusMeta[booking.status]
                        const roomMeta = studioRoomTypeMeta[booking.roomType]
                        const nextStatus = getNextBookingStatus(booking.status)

                        return (
                          <Article
                            key={booking.id}
                            padding={4}
                            radius="md"
                            border
                            className="flex flex-col gap-3 bg-am-surface sm:flex-row sm:items-center sm:justify-between"
                          >
                            <Stack space={1}>
                              <Inline space={2} align="center" wrap>
                                <Span className="font-mono text-xs font-semibold text-am-muted">
                                  {booking.bookingCode}
                                </Span>
                                <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
                                <Badge tone={roomMeta.tone}>{roomMeta.label}</Badge>
                              </Inline>
                              <Text variant="body" className="font-semibold">
                                {booking.artistName}
                              </Text>
                              <Text variant="body-small" color="muted" className="tabular-nums">
                                {booking.sessionDate} at {booking.timeSlot} ·{' '}
                                {booking.durationHours} h ·{' '}
                                {formatMusicCurrency(booking.totalAmount, locale, currency)}
                              </Text>
                            </Stack>

                            <Inline space={2} wrap className="shrink-0">
                              {nextStatus ? (
                                <Button
                                  size="sm"
                                  variant="secondary"
                                  onClick={() => handleStatusUpdate(booking.id, nextStatus)}
                                  className="min-h-9"
                                >
                                  {getBookingAdvanceLabel(booking.status)}
                                </Button>
                              ) : null}
                              {booking.status !== 'cancelled' && booking.status !== 'completed' ? (
                                <Button
                                  size="sm"
                                  variant="tertiary"
                                  onClick={() => handleStatusUpdate(booking.id, 'cancelled')}
                                  className="min-h-9"
                                >
                                  Cancel
                                </Button>
                              ) : null}
                            </Inline>
                          </Article>
                        )
                      })}
                    </Stack>
                  </Stack>
                ) : null}
              </Stack>
            </Box>

            <Box className="lg:col-span-5">
              {selectedRoom ? (
                <Card as="article" variant="filled" className="border border-am-border">
                  <Card.Header>
                    <Inline space={2} align="center" className="justify-between">
                      <Card.Eyebrow>Session Configurator</Card.Eyebrow>
                      <Badge tone={studioRoomTypeMeta[selectedRoom.roomType].tone}>
                        {selectedRoom.name}
                      </Badge>
                    </Inline>
                    <Card.Title as="h3">Configure & quote session</Card.Title>
                    <Card.Description>
                      Estimated total updates automatically as you adjust hours and engineer
                      support.
                    </Card.Description>
                  </Card.Header>

                  <Card.Content>
                    <Stack space={4}>
                      <DataCard
                        headingLevel="h3"
                        title="Estimated session total"
                        value={formatMusicCurrency(estimatedTotal, locale, currency)}
                        description={`${safeDurationHours} h at ${formatMusicCurrency(selectedRoom.hourlyRate, locale, currency)}/h + ${formatMusicCurrency(engineerFee, locale, currency)} engineer`}
                        icon={<DollarSignIcon className="size-4" />}
                        variant="outlined"
                        size="sm"
                      />

                      <Input
                        label="Artist or project name"
                        placeholder="e.g. Luna & The Echoes"
                        value={artistName}
                        onChange={(event) => {
                          setArtistName(event.target.value)
                          if (artistError) setArtistError(undefined)
                        }}
                        error={artistError}
                        required
                      />

                      <Grid columns={{ mobile: 1, tablet: 2, desktop: 2 }} space={3}>
                        <Input
                          label="Session date"
                          type="date"
                          value={sessionDate}
                          onChange={(event) => setSessionDate(event.target.value)}
                        />
                        <Input
                          label="Duration (hours)"
                          type="number"
                          min={1}
                          max={16}
                          value={String(safeDurationHours)}
                          onChange={(event) =>
                            setDurationHours(Math.max(1, Number(event.target.value) || 1))
                          }
                        />
                      </Grid>

                      <Stack space={2}>
                        <Text variant="caption" color="muted">
                          Quick duration presets
                        </Text>
                        <Inline space={2} wrap>
                          {DURATION_PRESETS.map((hours) => (
                            <Button
                              key={hours}
                              size="sm"
                              variant={safeDurationHours === hours ? 'primary' : 'tertiary'}
                              aria-pressed={safeDurationHours === hours}
                              onClick={() => setDurationHours(hours)}
                              className="min-h-9 min-w-12 tabular-nums"
                            >
                              {hours} h
                            </Button>
                          ))}
                        </Inline>
                      </Stack>

                      <Stack space={2}>
                        <Text variant="caption" color="muted">
                          Available start times
                        </Text>
                        <Inline space={2} wrap>
                          {availableSlots.map((slot) => (
                            <Button
                              key={slot}
                              size="sm"
                              variant={activeSlot === slot ? 'primary' : 'tertiary'}
                              aria-pressed={activeSlot === slot}
                              onClick={() => setSelectedSlot(slot)}
                              className="min-h-9 tabular-nums"
                            >
                              <ClockIcon aria-hidden="true" className="size-3.5" />
                              <span>{slot}</span>
                            </Button>
                          ))}
                        </Inline>
                      </Stack>

                      <Switch
                        label={`Include house sound engineer (+${formatMusicCurrency(selectedRoom.engineerFee, locale, currency)})`}
                        hint="Includes mic routing, cue mixes, and stem bounce at wrap."
                        checked={engineerIncluded}
                        onChange={(event) => setEngineerIncluded(event.target.checked)}
                      />

                      <Divider />

                      <Stack space={2.5}>
                        <Button
                          variant="primary"
                          fullWidth
                          onClick={handleConfirmBooking}
                          startIcon={<CalendarIcon aria-hidden="true" className="size-4" />}
                          className="min-h-10"
                        >
                          Confirm studio session
                        </Button>

                        <Inline space={2} wrap className="justify-between">
                          <CopyButton
                            value={quoteMessage}
                            label="Copy quote summary"
                            copiedLabel="Quote copied"
                            variant="secondary"
                            className="min-h-9"
                          />
                          {contactUrl ? (
                            <a
                              href={contactUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-9 items-center justify-center gap-2 rounded-am-md border border-am-border bg-am-surface px-3.5 py-2 text-xs font-semibold text-am-foreground transition-colors hover:bg-am-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus"
                            >
                              <WhatsAppIcon aria-hidden="true" className="size-4 text-am-success" />
                              <span>Send via WhatsApp</span>
                            </a>
                          ) : null}
                        </Inline>
                      </Stack>

                      {lastSubmission ? (
                        <Alert
                          tone="success"
                          title={`Session ${lastSubmission.booking.bookingCode} confirmed`}
                        >
                          <Stack space={2}>
                            <Text variant="body-small">
                              {lastSubmission.booking.artistName} booked {selectedRoom.name} for{' '}
                              {lastSubmission.booking.sessionDate} at{' '}
                              {lastSubmission.booking.timeSlot}.
                            </Text>
                            <Inline space={2} align="center" wrap>
                              <CopyButton
                                value={lastSubmission.payloadJson}
                                label="Copy check-in JSON"
                                copiedLabel="JSON copied"
                                variant="tertiary"
                                className="min-h-9"
                              />
                            </Inline>
                          </Stack>
                        </Alert>
                      ) : null}
                    </Stack>
                  </Card.Content>
                </Card>
              ) : null}
            </Box>
          </Grid>
        )}
      </Stack>
    </Region>
  )
}

/**
 * Interactive release distribution pipeline with KPI cards, ISRC formatting,
 * stage timeline progression, tracklist builder, and copyable DSP release sheets.
 */
export function ReleaseDistributionPipeline({
  releases: initialReleases,
  defaultReleaseId,
  title = 'Music Releases & DSP Distribution',
  subtitle = 'Monitor mastering clearance, ISRC validation, and multi-DSP release milestones.',
  onAdvanceStage,
  onStatusChange,
  onAddTrack,
  className,
}: ReleaseDistributionPipelineProps) {
  const headingId = useId()
  const [releases, setReleases] = useState<MusicReleaseItem[]>(() =>
    initialReleases.map((item) => ({ ...item, tracks: [...item.tracks] })),
  )
  const [selectedReleaseId, setSelectedReleaseId] = useState<string>(
    defaultReleaseId ?? initialReleases[0]?.id ?? '',
  )
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [activeTab, setActiveTab] = useState('pipeline')
  const [newTrackTitle, setNewTrackTitle] = useState('')
  const [newTrackIsrc, setNewTrackIsrc] = useState('')
  const [newTrackDuration, setNewTrackDuration] = useState('195')
  const [trackError, setTrackError] = useState<string | undefined>()
  const [stageNotice, setStageNotice] = useState<string | null>(null)

  const statusFilterOptions: readonly SelectOption[] = useMemo(
    () => [
      { label: 'All statuses', value: 'all' },
      ...(Object.keys(releaseStatusMeta) as ReleaseDistributionStatus[]).map((key) => ({
        label: releaseStatusMeta[key].label,
        value: key,
      })),
    ],
    [],
  )

  const filteredReleases = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return releases.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) {
        return false
      }
      if (!query) return true
      const formattedIsrc = formatIsrcCode(item.isrc).toLowerCase()
      return (
        item.releaseTitle.toLowerCase().includes(query) ||
        item.artistName.toLowerCase().includes(query) ||
        formattedIsrc.includes(query)
      )
    })
  }, [releases, searchQuery, statusFilter])

  const selectedRelease = useMemo(
    () => filteredReleases.find((item) => item.id === selectedReleaseId) ?? filteredReleases[0],
    [filteredReleases, selectedReleaseId],
  )

  const catalogMetrics = useMemo(() => {
    let liveCount = 0
    let totalTracks = 0
    let totalSeconds = 0

    for (const release of releases) {
      if (release.status === 'live') liveCount += 1
      totalTracks += release.trackCount
      totalSeconds += release.totalDurationSeconds
    }

    return {
      totalReleases: releases.length,
      liveCount,
      totalTracks,
      totalRuntime: formatTrackDuration(totalSeconds),
    }
  }, [releases])

  const handleAdvanceRelease = (release: MusicReleaseItem) => {
    const nextStage = getNextReleaseStage(release.status)
    if (!nextStage) return

    setReleases((prev) =>
      prev.map((item) => (item.id === release.id ? { ...item, status: nextStage } : item)),
    )
    setStageNotice(`"${release.releaseTitle}" moved to ${releaseStatusMeta[nextStage].label}.`)
    onAdvanceStage?.(release.id, nextStage)
    onStatusChange?.(release.id, nextStage)
  }

  const handleSetStatus = (release: MusicReleaseItem, nextStatus: ReleaseDistributionStatus) => {
    setReleases((prev) =>
      prev.map((item) => (item.id === release.id ? { ...item, status: nextStatus } : item)),
    )
    setStageNotice(
      `"${release.releaseTitle}" status updated to ${releaseStatusMeta[nextStatus].label}.`,
    )
    onStatusChange?.(release.id, nextStatus)
  }

  const handleAddTrackSubmit = () => {
    if (!selectedRelease) return
    const trimmedTitle = newTrackTitle.trim()
    const cleanIsrc = newTrackIsrc.replace(/[^a-zA-Z0-9]/g, '').toUpperCase()
    const parsedDuration = Math.max(1, Number(newTrackDuration) || 0)

    if (!trimmedTitle) {
      setTrackError('Enter a track title before adding it to the release.')
      return
    }
    if (cleanIsrc.length !== 12) {
      setTrackError('ISRC must contain 12 alphanumeric characters (e.g. BRAMT2600012).')
      return
    }

    setTrackError(undefined)
    const newTrack: ReleaseTrackItem = {
      id: `trk-${selectedRelease.tracks.length + 1}-${Date.now()}`,
      title: trimmedTitle,
      isrc: cleanIsrc,
      durationSeconds: parsedDuration,
    }

    setReleases((prev) =>
      prev.map((item) =>
        item.id === selectedRelease.id
          ? {
              ...item,
              tracks: [...item.tracks, newTrack],
              trackCount: item.trackCount + 1,
              totalDurationSeconds: item.totalDurationSeconds + parsedDuration,
            }
          : item,
      ),
    )
    setNewTrackTitle('')
    setNewTrackIsrc('')
    setStageNotice(`Added "${trimmedTitle}" (${formatIsrcCode(cleanIsrc)}) to tracklist.`)
    onAddTrack?.(selectedRelease.id, newTrack)
  }

  const selectedCompliance = selectedRelease
    ? checkFormatTrackCompliance(selectedRelease.format, selectedRelease.trackCount)
    : null

  const releaseSummaryText = selectedRelease ? buildReleaseSummaryText(selectedRelease) : ''

  const releaseTabs: TabItem[] = selectedRelease
    ? [
        {
          value: 'pipeline',
          label: 'Distribution Pipeline',
          content: (
            <Stack space={4}>
              <Timeline
                variant="cards"
                ariaLabel={`${selectedRelease.releaseTitle} distribution milestones`}
                items={buildReleaseTimelineItems(selectedRelease.status)}
              />

              <Inline space={2} wrap className="justify-between border-t border-am-border pt-4">
                <Inline space={2} wrap>
                  {getNextReleaseStage(selectedRelease.status) ? (
                    <Button
                      variant="primary"
                      size="sm"
                      endIcon={<ArrowRightIcon aria-hidden="true" className="size-4" />}
                      onClick={() => handleAdvanceRelease(selectedRelease)}
                      className="min-h-9"
                    >
                      Advance to{' '}
                      {
                        releaseStatusMeta[
                          getNextReleaseStage(selectedRelease.status) as ReleaseDistributionStatus
                        ].label
                      }
                    </Button>
                  ) : null}
                  {selectedRelease.status !== 'takedown' ? (
                    <Button
                      variant="tertiary"
                      size="sm"
                      onClick={() => handleSetStatus(selectedRelease, 'takedown')}
                      className="min-h-9"
                    >
                      Request takedown
                    </Button>
                  ) : (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handleSetStatus(selectedRelease, 'draft')}
                      className="min-h-9"
                    >
                      Restore to Draft
                    </Button>
                  )}
                </Inline>

                <CopyButton
                  value={releaseSummaryText}
                  label="Copy release sheet"
                  copiedLabel="Sheet copied"
                  variant="secondary"
                  className="min-h-9"
                />
              </Inline>
            </Stack>
          ),
        },
        {
          value: 'tracks',
          label: `Tracklist (${selectedRelease.trackCount})`,
          content: (
            <Stack space={4}>
              {selectedCompliance ? (
                <Alert
                  tone={selectedCompliance.compliant ? 'info' : 'warning'}
                  title={selectedCompliance.compliant ? 'Format validation passed' : 'Format check'}
                >
                  {selectedCompliance.message}
                </Alert>
              ) : null}

              <OrderedList className="flex flex-col gap-2">
                {selectedRelease.tracks.map((track, index) => (
                  <ListItem
                    key={track.id}
                    className="flex flex-col gap-2 rounded-am-md border border-am-border bg-am-surface p-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <Inline space={3} align="center">
                      <Span className="inline-flex size-7 shrink-0 items-center justify-center rounded-am-full bg-am-surface-muted text-xs font-semibold text-am-foreground tabular-nums">
                        {index + 1}
                      </Span>
                      <Stack space={0.5}>
                        <Inline space={2} align="center" wrap>
                          <Span className="font-semibold text-am-foreground">{track.title}</Span>
                          {track.explicit ? <Badge tone="warning">Explicit</Badge> : null}
                        </Inline>
                        <Text variant="caption" color="muted" className="font-mono tabular-nums">
                          ISRC: {formatIsrcCode(track.isrc)}
                          {track.bpm ? ` · ${track.bpm} BPM` : ''}
                        </Text>
                      </Stack>
                    </Inline>
                    <Span className="text-sm font-semibold text-am-foreground tabular-nums">
                      {formatTrackDuration(track.durationSeconds)}
                    </Span>
                  </ListItem>
                ))}
              </OrderedList>

              <Box padding={4} radius="md" border className="bg-am-surface-muted/40">
                <Stack space={3}>
                  <Text variant="body-small" className="font-semibold">
                    Register additional track
                  </Text>
                  <Grid columns={{ mobile: 1, tablet: 3, desktop: 3 }} space={3}>
                    <Input
                      label="Track title"
                      placeholder="e.g. Midnight Echoes (Dub)"
                      value={newTrackTitle}
                      onChange={(event) => {
                        setNewTrackTitle(event.target.value)
                        if (trackError) setTrackError(undefined)
                      }}
                    />
                    <Input
                      label="12-char ISRC"
                      placeholder="BRAMT2600099"
                      value={newTrackIsrc}
                      onChange={(event) => {
                        setNewTrackIsrc(event.target.value)
                        if (trackError) setTrackError(undefined)
                      }}
                    />
                    <Input
                      label="Duration (seconds)"
                      type="number"
                      min={1}
                      value={newTrackDuration}
                      onChange={(event) => setNewTrackDuration(event.target.value)}
                    />
                  </Grid>
                  {trackError ? (
                    <Text role="alert" variant="caption" color="danger">
                      {trackError}
                    </Text>
                  ) : null}
                  <Inline space={2}>
                    <Button
                      size="sm"
                      variant="secondary"
                      startIcon={<PlusIcon aria-hidden="true" className="size-4" />}
                      onClick={handleAddTrackSubmit}
                      className="min-h-9"
                    >
                      Add track to release
                    </Button>
                  </Inline>
                </Stack>
              </Box>
            </Stack>
          ),
        },
        {
          value: 'summary',
          label: 'DSP Metadata',
          content: (
            <Stack space={4}>
              <DescriptionList className="grid grid-cols-1 gap-3 rounded-am-md border border-am-border p-4 sm:grid-cols-2">
                <div>
                  <DescriptionTerm className="text-xs font-medium text-am-muted">
                    Primary ISRC
                  </DescriptionTerm>
                  <DescriptionDetails className="mt-0.5 font-mono text-sm font-semibold">
                    {formatIsrcCode(selectedRelease.isrc)}
                  </DescriptionDetails>
                </div>
                <div>
                  <DescriptionTerm className="text-xs font-medium text-am-muted">
                    Total Runtime
                  </DescriptionTerm>
                  <DescriptionDetails className="mt-0.5 text-sm font-semibold tabular-nums">
                    {formatTrackDuration(selectedRelease.totalDurationSeconds)}
                  </DescriptionDetails>
                </div>
                <div>
                  <DescriptionTerm className="text-xs font-medium text-am-muted">
                    Release Date
                  </DescriptionTerm>
                  <DescriptionDetails className="mt-0.5 text-sm font-semibold tabular-nums">
                    {selectedRelease.releaseDate || 'TBD'}
                  </DescriptionDetails>
                </div>
                <div>
                  <DescriptionTerm className="text-xs font-medium text-am-muted">
                    UPC / Genre
                  </DescriptionTerm>
                  <DescriptionDetails className="mt-0.5 text-sm font-semibold">
                    {selectedRelease.upc || 'Pending UPC'} ·{' '}
                    {selectedRelease.primaryGenre || 'Alternative'}
                  </DescriptionDetails>
                </div>
              </DescriptionList>

              <Box padding={4} radius="md" border className="bg-am-surface-muted/40">
                <Stack space={2}>
                  <Inline space={2} align="center" className="justify-between">
                    <Text variant="caption" color="muted">
                      Formatted distribution brief
                    </Text>
                    <CopyButton
                      value={releaseSummaryText}
                      label="Copy brief"
                      copiedLabel="Brief copied"
                      variant="secondary"
                      className="min-h-9"
                    />
                  </Inline>
                  <pre className="m-0 overflow-x-auto font-mono text-xs leading-5 whitespace-pre-wrap text-am-foreground">
                    {releaseSummaryText}
                  </pre>
                </Stack>
              </Box>
            </Stack>
          ),
        },
      ]
    : []

  return (
    <Region
      aria-labelledby={headingId}
      className={cn(
        'rounded-am-lg border border-am-border bg-am-surface p-5 shadow-am-sm sm:p-6',
        className,
      )}
    >
      <Stack space={6}>
        <LandmarkHeader className="flex flex-col gap-3 border-b border-am-border pb-4 sm:flex-row sm:items-end sm:justify-between">
          <Stack space={1}>
            <Inline space={2} align="center">
              <Badge tone="primary">
                <DiscIcon aria-hidden="true" className="size-3.5" />
                <span>Catalog & DSPs</span>
              </Badge>
            </Inline>
            <Heading id={headingId} level={2} variant="title-2">
              {title}
            </Heading>
            <Text variant="body-small" color="muted">
              {subtitle}
            </Text>
          </Stack>
        </LandmarkHeader>

        <Grid columns={{ mobile: 1, tablet: 2, desktop: 4 }} space={4}>
          <DataCard
            headingLevel="h3"
            title="Catalog releases"
            value={catalogMetrics.totalReleases}
            description="Active singles, EPs, and LPs"
            icon={<DiscIcon className="size-4" />}
            optimizeOffscreen
          />
          <DataCard
            headingLevel="h3"
            title="Live on DSPs"
            value={catalogMetrics.liveCount}
            description="Streaming across stores"
            icon={<RadioIcon className="size-4" />}
            optimizeOffscreen
          />
          <DataCard
            headingLevel="h3"
            title="Registered tracks"
            value={catalogMetrics.totalTracks}
            description="ISRC-assigned masters"
            icon={<LayersIcon className="size-4" />}
            optimizeOffscreen
          />
          <DataCard
            headingLevel="h3"
            title="Total catalog runtime"
            value={catalogMetrics.totalRuntime}
            description="Combined audio duration"
            icon={<ClockIcon className="size-4" />}
            optimizeOffscreen
          />
        </Grid>

        {stageNotice ? (
          <Alert tone="success" title="Release updated">
            {stageNotice}
          </Alert>
        ) : null}

        <Grid columns={{ mobile: 1, tablet: 1, desktop: 12 }} space={6}>
          <Box className="lg:col-span-5">
            <Stack space={4}>
              <Grid columns={{ mobile: 1, tablet: 2, desktop: 1 }} space={3}>
                <Input
                  label="Search catalog"
                  placeholder="Title, artist, or ISRC"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  prefix={<SearchIcon className="size-4" />}
                />
                <Select
                  label="Filter by distribution status"
                  options={statusFilterOptions}
                  value={statusFilter}
                  onValueChange={(next) => setStatusFilter(next ?? 'all')}
                />
              </Grid>

              {filteredReleases.length === 0 ? (
                <EmptyState
                  icon={<DiscIcon aria-hidden="true" className="size-6" />}
                  title="No matching releases"
                  description="Clear the search filter or select another distribution status."
                />
              ) : (
                <Stack space={3}>
                  {filteredReleases.map((release) => {
                    const formatMeta = releaseFormatMeta[release.format]
                    const statusMeta = releaseStatusMeta[release.status]
                    const isSelected = selectedRelease?.id === release.id

                    return (
                      <Card
                        key={release.id}
                        as="article"
                        variant="outlined"
                        className={cn(
                          'motion-safe:transition-colors',
                          isSelected && 'border-am-primary ring-2 ring-am-primary/15',
                        )}
                      >
                        <Card.Header>
                          <Inline space={2} align="center" wrap className="justify-between">
                            <Inline space={1.5} wrap>
                              <Badge tone={formatMeta.tone}>{formatMeta.label}</Badge>
                              <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
                            </Inline>
                            <Span className="font-mono text-xs text-am-muted">
                              {formatIsrcCode(release.isrc)}
                            </Span>
                          </Inline>
                          <Card.Title as="h3" className="mt-1">
                            {release.releaseTitle}
                          </Card.Title>
                          <Card.Description>
                            {release.artistName} · {release.trackCount}{' '}
                            {release.trackCount === 1 ? 'track' : 'tracks'} ·{' '}
                            {formatTrackDuration(release.totalDurationSeconds)}
                          </Card.Description>
                        </Card.Header>

                        <Card.Footer className="justify-between">
                          <Text variant="caption" color="muted" className="tabular-nums">
                            Street date: {release.releaseDate || 'TBD'}
                          </Text>
                          <Button
                            size="sm"
                            variant={isSelected ? 'primary' : 'secondary'}
                            aria-pressed={isSelected}
                            onClick={() => setSelectedReleaseId(release.id)}
                            className="min-h-9"
                          >
                            {isSelected ? 'Inspecting' : 'Inspect release'}
                          </Button>
                        </Card.Footer>
                      </Card>
                    )
                  })}
                </Stack>
              )}
            </Stack>
          </Box>

          <Box className="lg:col-span-7">
            {selectedRelease ? (
              <Card as="article" variant="outlined">
                <Card.Header>
                  <Inline space={2} align="center" wrap className="justify-between">
                    <Inline space={2} wrap>
                      <Badge tone={releaseFormatMeta[selectedRelease.format].tone}>
                        {releaseFormatMeta[selectedRelease.format].label}
                      </Badge>
                      <Badge tone={releaseStatusMeta[selectedRelease.status].tone}>
                        {releaseStatusMeta[selectedRelease.status].label}
                      </Badge>
                    </Inline>
                    {selectedRelease.distributors && selectedRelease.distributors.length > 0 ? (
                      <Text variant="caption" color="muted">
                        {selectedRelease.distributors.join(' · ')}
                      </Text>
                    ) : null}
                  </Inline>
                  <Card.Title as="h3">{selectedRelease.releaseTitle}</Card.Title>
                  <Card.Description>
                    {selectedRelease.artistName} · Primary ISRC{' '}
                    {formatIsrcCode(selectedRelease.isrc)}
                  </Card.Description>
                </Card.Header>

                <Card.Content>
                  <Tabs
                    label="Release workflow views"
                    items={releaseTabs}
                    value={activeTab}
                    onValueChange={setActiveTab}
                  />
                </Card.Content>
              </Card>
            ) : null}
          </Box>
        </Grid>
      </Stack>
    </Region>
  )
}

/**
 * Interactive publishing & master royalty split calculator with 100% validation,
 * one-click auto-balancing, non-drag stepper adjustments, and live currency payouts.
 */
export function RoyaltySplitCalculator({
  releaseTitle: defaultReleaseTitle = 'Neon Skyline (Master & Publishing)',
  initialParticipants = [
    { id: 'part-1', name: 'Clara Azevedo', role: 'composer', sharePercent: 50 },
    { id: 'part-2', name: 'Rafael Moura', role: 'producer', sharePercent: 30 },
    { id: 'part-3', name: 'Opala Publishing', role: 'publisher', sharePercent: 20 },
  ],
  defaultPoolAmount = 12500,
  currency = 'USD',
  locale = 'en-US',
  title = 'Royalty Splits & Rights Clearance',
  subtitle = 'Validate collaborator percentages to 100% and preview net royalty distributions.',
  onSaveSplits,
  className,
}: RoyaltySplitCalculatorProps) {
  const headingId = useId()
  const [releaseTitle, setReleaseTitle] = useState(defaultReleaseTitle)
  const [poolAmount, setPoolAmount] = useState(defaultPoolAmount)
  const [participants, setParticipants] = useState<RoyaltySplitItem[]>([...initialParticipants])
  const [newName, setNewName] = useState('')
  const [newRole, setNewRole] = useState<MusicRightsRole>('performer')
  const [newShare, setNewShare] = useState('10')
  const [addError, setAddError] = useState<string | undefined>()
  const [savedNotice, setSavedNotice] = useState<string | null>(null)

  const safePoolAmount = Number.isFinite(poolAmount) ? Math.max(0, poolAmount) : 0
  const validation = useMemo(() => validateRoyaltySplits(participants), [participants])
  const remainingPercent = Number((100 - validation.totalPercent).toFixed(2))

  const splitSheetSummary = useMemo(() => {
    const lines = participants.map(
      (item) =>
        `- ${item.name} (${RIGHTS_ROLE_LABELS[item.role]}): ${item.sharePercent}% (${formatMusicCurrency((safePoolAmount * item.sharePercent) / 100, locale, currency)})`,
    )
    return [
      `Royalty Split Sheet: ${releaseTitle || 'Untitled Release'}`,
      `Net Pool: ${formatMusicCurrency(safePoolAmount, locale, currency)}`,
      `Allocated: ${validation.totalPercent}% (${validation.valid ? 'Cleared' : 'Pending adjustment'})`,
      ...lines,
    ].join('\n')
  }, [currency, locale, participants, releaseTitle, safePoolAmount, validation])

  const handleShareChange = (id: string, nextShare: number) => {
    const clamped = Number.isFinite(nextShare) ? Math.max(0, Math.min(100, nextShare)) : 0
    setParticipants((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, sharePercent: Number(clamped.toFixed(2)) } : item,
      ),
    )
    setSavedNotice(null)
  }

  const handleRoleChange = (id: string, nextRole: MusicRightsRole) => {
    setParticipants((prev) =>
      prev.map((item) => (item.id === id ? { ...item, role: nextRole } : item)),
    )
    setSavedNotice(null)
  }

  const handleRemoveParticipant = (id: string) => {
    setParticipants((prev) => prev.filter((item) => item.id !== id))
    setSavedNotice(null)
  }

  const handleEvenSplit = () => {
    if (participants.length === 0) return
    const count = participants.length
    const base = Number((100 / count).toFixed(2))
    const remainder = Number((100 - base * count).toFixed(2))

    setParticipants((prev) =>
      prev.map((item, index) => ({
        ...item,
        sharePercent: index === 0 ? Number((base + remainder).toFixed(2)) : base,
      })),
    )
    setSavedNotice(null)
  }

  const handleAutoBalanceLast = () => {
    if (participants.length === 0) return
    const lastIndex = participants.length - 1
    const othersTotal = participants
      .slice(0, lastIndex)
      .reduce((acc, item) => acc + item.sharePercent, 0)
    const balancedShare = Math.max(0, Number((100 - othersTotal).toFixed(2)))

    setParticipants((prev) =>
      prev.map((item, index) =>
        index === lastIndex ? { ...item, sharePercent: balancedShare } : item,
      ),
    )
    setSavedNotice(null)
  }

  const handleAddParticipant = () => {
    const trimmedName = newName.trim()
    const parsedShare = Number(newShare)

    if (!trimmedName) {
      setAddError('Enter the collaborator or publisher name.')
      return
    }
    if (!Number.isFinite(parsedShare) || parsedShare < 0 || parsedShare > 100) {
      setAddError('Share percentage must be between 0 and 100.')
      return
    }

    setAddError(undefined)
    const newItem: RoyaltySplitItem = {
      id: `part-${participants.length + 1}-${Date.now()}`,
      name: trimmedName,
      role: newRole,
      sharePercent: Number(parsedShare.toFixed(2)),
    }

    setParticipants((prev) => [...prev, newItem])
    setNewName('')
    setSavedNotice(null)
  }

  const handleSave = () => {
    if (!validation.valid) return
    const result: RoyaltySplitResult = {
      releaseTitle: releaseTitle.trim() || 'Untitled Release',
      poolAmount: safePoolAmount,
      participants,
      totalPercent: validation.totalPercent,
      valid: validation.valid,
    }
    setSavedNotice(
      `Cleared ${participants.length} rights holders totaling 100% for "${result.releaseTitle}".`,
    )
    onSaveSplits?.(result)
  }

  return (
    <Region
      aria-labelledby={headingId}
      className={cn(
        'rounded-am-lg border border-am-border bg-am-surface p-5 shadow-am-sm sm:p-6',
        className,
      )}
    >
      <Stack space={6}>
        <LandmarkHeader className="flex flex-col gap-3 border-b border-am-border pb-4 sm:flex-row sm:items-end sm:justify-between">
          <Stack space={1}>
            <Inline space={2} align="center">
              <Badge tone="primary">
                <SparklesIcon aria-hidden="true" className="size-3.5" />
                <span>Rights & Publishing</span>
              </Badge>
            </Inline>
            <Heading id={headingId} level={2} variant="title-2">
              {title}
            </Heading>
            <Text variant="body-small" color="muted">
              {subtitle}
            </Text>
          </Stack>

          <Inline space={2} wrap className="shrink-0">
            <Button
              size="sm"
              variant="tertiary"
              onClick={handleEvenSplit}
              disabled={participants.length === 0}
              className="min-h-9"
            >
              Even split
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={handleAutoBalanceLast}
              disabled={participants.length === 0 || validation.valid}
              className="min-h-9"
            >
              Auto-balance to 100%
            </Button>
            <CopyButton
              value={splitSheetSummary}
              label="Copy split sheet"
              copiedLabel="Sheet copied"
              variant="secondary"
              className="min-h-9"
            />
          </Inline>
        </LandmarkHeader>

        <Grid columns={{ mobile: 1, tablet: 3, desktop: 3 }} space={4}>
          <DataCard
            headingLevel="h3"
            title="Total allocated share"
            value={`${validation.totalPercent}%`}
            badge={
              <Badge tone={validation.valid ? 'success' : 'warning'}>
                {validation.valid ? 'Balanced (100%)' : 'Adjust splits'}
              </Badge>
            }
            icon={<PercentIcon className="size-4" />}
            footer={
              <Progress
                value={Math.min(100, validation.totalPercent)}
                max={100}
                label="Allocation toward 100%"
                showValue
              />
            }
          />
          <DataCard
            headingLevel="h3"
            title="Net royalty pool"
            value={formatMusicCurrency(safePoolAmount, locale, currency)}
            description="Calculated across DSP & sync payouts"
            icon={<DollarSignIcon className="size-4" />}
          />
          <DataCard
            headingLevel="h3"
            title="Rights holders"
            value={participants.length}
            description="Composers, producers & publishers"
            icon={<UsersIcon className="size-4" />}
          />
        </Grid>

        <Grid columns={{ mobile: 1, tablet: 2, desktop: 2 }} space={4}>
          <Input
            label="Release or track title"
            value={releaseTitle}
            onChange={(event) => {
              setReleaseTitle(event.target.value)
              setSavedNotice(null)
            }}
          />
          <Input
            label={`Net royalty pool (${currency})`}
            type="number"
            min={0}
            value={String(safePoolAmount)}
            onChange={(event) => {
              setPoolAmount(Math.max(0, Number(event.target.value) || 0))
              setSavedNotice(null)
            }}
          />
        </Grid>

        <Alert
          tone={validation.valid ? 'success' : 'warning'}
          title={
            validation.valid
              ? 'Royalty splits total 100% and are ready for clearance'
              : `Royalty splits currently total ${validation.totalPercent}%`
          }
        >
          {validation.valid ? (
            'All rights holders sum to 100%. You can export or confirm this split sheet.'
          ) : (
            <Inline space={2} align="center" wrap>
              <AlertCircleIcon aria-hidden="true" className="size-4 shrink-0" />
              <Span className="tabular-nums">
                {remainingPercent > 0
                  ? `Allocate ${remainingPercent}% more to reach 100%.`
                  : `Reduce total shares by ${Math.abs(remainingPercent)}% to reach 100%.`}
              </Span>
            </Inline>
          )}
        </Alert>

        {participants.length === 0 ? (
          <EmptyState
            icon={<UserIcon aria-hidden="true" className="size-6" />}
            title="No collaborators added"
            description="Add at least one composer, producer, performer, or publisher below."
          />
        ) : (
          <Stack space={3}>
            <Heading level={3} variant="title-3">
              Collaborator breakdown
            </Heading>

            {participants.map((participant) => {
              const payout = (safePoolAmount * participant.sharePercent) / 100

              return (
                <Article
                  key={participant.id}
                  padding={4}
                  radius="md"
                  border
                  className="grid grid-cols-1 gap-4 bg-am-surface lg:grid-cols-12 lg:items-end"
                >
                  <Stack space={1} className="lg:col-span-3">
                    <Text variant="body" className="font-semibold">
                      {participant.name}
                    </Text>
                    <Text variant="caption" color="muted" className="tabular-nums">
                      Est. payout: {formatMusicCurrency(payout, locale, currency)}
                    </Text>
                  </Stack>

                  <Box className="lg:col-span-3">
                    <Select
                      label={`Role for ${participant.name}`}
                      options={MUSIC_RIGHTS_ROLE_OPTIONS}
                      value={participant.role}
                      onValueChange={(next) => {
                        if (next) {
                          handleRoleChange(participant.id, next as MusicRightsRole)
                        }
                      }}
                    />
                  </Box>

                  <Box className="lg:col-span-4">
                    <Inline space={2} align="end">
                      <Button
                        size="sm"
                        variant="tertiary"
                        aria-label={`Decrease share for ${participant.name} by 5%`}
                        onClick={() =>
                          handleShareChange(participant.id, participant.sharePercent - 5)
                        }
                        className="min-h-9 min-w-9 px-2.5"
                      >
                        <MinusIcon aria-hidden="true" className="size-4" />
                      </Button>

                      <Box className="min-w-24 flex-1">
                        <Input
                          label={`Share (%) for ${participant.name}`}
                          type="number"
                          min={0}
                          max={100}
                          step={0.5}
                          value={String(participant.sharePercent)}
                          onChange={(event) =>
                            handleShareChange(participant.id, Number(event.target.value))
                          }
                        />
                      </Box>

                      <Button
                        size="sm"
                        variant="tertiary"
                        aria-label={`Increase share for ${participant.name} by 5%`}
                        onClick={() =>
                          handleShareChange(participant.id, participant.sharePercent + 5)
                        }
                        className="min-h-9 min-w-9 px-2.5"
                      >
                        <PlusIcon aria-hidden="true" className="size-4" />
                      </Button>
                    </Inline>
                  </Box>

                  <Box className="flex justify-end lg:col-span-2">
                    <Button
                      size="sm"
                      variant="tertiary"
                      aria-label={`Remove ${participant.name}`}
                      startIcon={<TrashIcon aria-hidden="true" className="size-4" />}
                      onClick={() => handleRemoveParticipant(participant.id)}
                      className="min-h-9"
                    >
                      Remove
                    </Button>
                  </Box>
                </Article>
              )
            })}
          </Stack>
        )}

        <Box padding={4} radius="md" border className="bg-am-surface-muted/40">
          <Stack space={3}>
            <Heading level={3} variant="body" className="font-semibold">
              Add rights holder
            </Heading>
            <Grid columns={{ mobile: 1, tablet: 4, desktop: 4 }} space={3}>
              <Input
                label="Collaborator name"
                placeholder="e.g. Studio Mastering Lab"
                value={newName}
                onChange={(event) => {
                  setNewName(event.target.value)
                  if (addError) setAddError(undefined)
                }}
              />
              <Select
                label="Rights role"
                options={MUSIC_RIGHTS_ROLE_OPTIONS}
                value={newRole}
                onValueChange={(next) => {
                  if (next) setNewRole(next as MusicRightsRole)
                }}
              />
              <Input
                label="Initial share (%)"
                type="number"
                min={0}
                max={100}
                value={newShare}
                onChange={(event) => {
                  setNewShare(event.target.value)
                  if (addError) setAddError(undefined)
                }}
              />
              <Box className="flex items-end">
                <Button
                  variant="secondary"
                  fullWidth
                  startIcon={<PlusIcon aria-hidden="true" className="size-4" />}
                  onClick={handleAddParticipant}
                  className="min-h-10"
                >
                  Add collaborator
                </Button>
              </Box>
            </Grid>
            {addError ? (
              <Text role="alert" variant="caption" color="danger">
                {addError}
              </Text>
            ) : null}
          </Stack>
        </Box>

        <Inline space={3} wrap className="justify-between border-t border-am-border pt-4">
          <Inline space={2} align="center">
            {validation.valid ? (
              <CheckCircleIcon aria-hidden="true" className="size-4 text-am-success" />
            ) : (
              <AlertCircleIcon aria-hidden="true" className="size-4 text-am-warning" />
            )}
            <Text variant="body-small" color="muted">
              {validation.valid
                ? 'Ready to register split sheet with PRO & distributor.'
                : 'Adjust collaborator shares until total equals 100%.'}
            </Text>
          </Inline>

          <Button
            variant="primary"
            disabled={!validation.valid}
            onClick={handleSave}
            startIcon={<FileCheckIcon aria-hidden="true" className="size-4" />}
            endIcon={<SendIcon aria-hidden="true" className="size-4" />}
            className="min-h-10"
          >
            Confirm royalty splits
          </Button>
        </Inline>

        {savedNotice ? (
          <Alert tone="success" title="Split sheet confirmed">
            {savedNotice}
          </Alert>
        ) : null}
      </Stack>
    </Region>
  )
}
