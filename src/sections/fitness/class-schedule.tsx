import { useMemo, useState } from 'react'
import { Alert } from '../../components/alert/alert'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card } from '../../components/card/card'
import { EmptyState } from '../../components/empty-state/empty-state'
import {
  ActivityIcon,
  BikeIcon,
  CalendarIcon,
  CheckCircleIcon,
  ClockIcon,
  DumbbellIcon,
  FlameIcon,
  Icon,
  type IconComponent,
  LotusIcon,
  MapPinIcon,
  SearchIcon,
  UserIcon,
  UsersIcon,
} from '../../components/icon'
import { Input } from '../../components/input/input'
import { Progress } from '../../components/progress/progress'
import { Select, type SelectOption } from '../../components/select/select'
import { cn } from '../../lib/cn'
import { Article, Box, Grid, Heading, Inline, Region, Span, Stack, Text } from '../../primitives'

export type FitnessModality = 'strength' | 'pilates' | 'crossfit' | 'spinning' | 'martial-arts'

export type DayOfWeek = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun'

export interface FitnessClassSession {
  id: string
  title: string
  modality: FitnessModality
  instructor: string
  branch: string
  day: DayOfWeek
  startTime: string
  durationMinutes: number
  capacity: number
  spotsRemaining: number
  waitlistCount?: number
  level?: 'All Levels' | 'Beginner' | 'Intermediate' | 'Advanced'
}

export interface SpotBookingProps {
  sessionId: string
  classTitle: string
  capacity: number
  spotsRemaining: number
  waitlistCount?: number
  booked?: boolean
  waitlisted?: boolean
  onBook?: (sessionId: string) => void
  onCancelBooking?: (sessionId: string) => void
  onJoinWaitlist?: (sessionId: string) => void
  onLeaveWaitlist?: (sessionId: string) => void
  className?: string
}

export interface ClassScheduleBoardProps {
  sessions: readonly FitnessClassSession[]
  initialBookedIds?: readonly string[]
  initialWaitlistedIds?: readonly string[]
  onBookingChange?: (sessionId: string, booked: boolean) => void
  onWaitlistChange?: (sessionId: string, waitlisted: boolean) => void
  title?: string
  description?: string
  className?: string
}

const MODALITY_META: Record<
  FitnessModality,
  {
    label: string
    tone: 'primary' | 'success' | 'warning' | 'danger' | 'neutral'
    icon: IconComponent
  }
> = {
  strength: { label: 'Strength', tone: 'primary', icon: DumbbellIcon },
  pilates: { label: 'Pilates', tone: 'success', icon: LotusIcon },
  crossfit: { label: 'CrossFit / WOD', tone: 'danger', icon: FlameIcon },
  spinning: { label: 'Spinning', tone: 'warning', icon: BikeIcon },
  'martial-arts': { label: 'Martial Arts', tone: 'neutral', icon: ActivityIcon },
}

const DAY_OPTIONS: readonly SelectOption[] = [
  { label: 'All days', value: 'all' },
  { label: 'Monday', value: 'Mon' },
  { label: 'Tuesday', value: 'Tue' },
  { label: 'Wednesday', value: 'Wed' },
  { label: 'Thursday', value: 'Thu' },
  { label: 'Friday', value: 'Fri' },
  { label: 'Saturday', value: 'Sat' },
  { label: 'Sunday', value: 'Sun' },
]

const MODALITY_FILTER_OPTIONS: readonly { value: 'all' | FitnessModality; label: string }[] = [
  { value: 'all', label: 'All modalities' },
  { value: 'strength', label: 'Strength' },
  { value: 'pilates', label: 'Pilates' },
  { value: 'crossfit', label: 'CrossFit / WOD' },
  { value: 'spinning', label: 'Spinning' },
  { value: 'martial-arts', label: 'Martial Arts' },
]

/**
 * Interactive 1-click class spot reservation and waitlist control.
 * Displays remaining capacity and handles both open spots and full-class waitlists.
 */
export function SpotBooking({
  sessionId,
  classTitle,
  capacity,
  spotsRemaining,
  waitlistCount = 0,
  booked = false,
  waitlisted = false,
  onBook,
  onCancelBooking,
  onJoinWaitlist,
  onLeaveWaitlist,
  className,
}: SpotBookingProps) {
  const occupiedCount = Math.max(0, capacity - spotsRemaining)
  const isFull = spotsRemaining <= 0 && !booked

  const availabilityTone = booked
    ? 'success'
    : isFull
      ? 'danger'
      : spotsRemaining <= 3
        ? 'warning'
        : 'success'

  const availabilityLabel = booked
    ? 'Spot reserved'
    : isFull
      ? 'Class full'
      : `${spotsRemaining} ${spotsRemaining === 1 ? 'spot' : 'spots'} left`

  return (
    <Stack space={3} className={cn('w-full', className)}>
      <Stack direction="row" align="center" justify="between" space={2} wrap>
        <Inline align="center" space={1.5}>
          <Icon icon={UsersIcon} size="sm" tone="muted" />
          <Text variant="caption" color="muted">
            {occupiedCount}/{capacity} booked
          </Text>
        </Inline>
        <Badge tone={availabilityTone}>{availabilityLabel}</Badge>
      </Stack>

      <Progress
        value={occupiedCount}
        max={capacity}
        label={`${classTitle} capacity`}
        showValue={false}
      />

      {booked ? (
        <Button
          type="button"
          variant="secondary"
          size="sm"
          fullWidth
          aria-pressed={true}
          startIcon={<Icon icon={CheckCircleIcon} size="sm" tone="success" />}
          onClick={() => onCancelBooking?.(sessionId)}
        >
          Booked — Cancel spot
        </Button>
      ) : isFull ? (
        <Button
          type="button"
          variant={waitlisted ? 'secondary' : 'tertiary'}
          size="sm"
          fullWidth
          aria-pressed={waitlisted}
          onClick={() => (waitlisted ? onLeaveWaitlist?.(sessionId) : onJoinWaitlist?.(sessionId))}
        >
          {waitlisted
            ? `On waitlist (#${waitlistCount}) — Leave`
            : `Join waitlist (${waitlistCount} waiting)`}
        </Button>
      ) : (
        <Button
          type="button"
          variant="primary"
          size="sm"
          fullWidth
          aria-pressed={false}
          onClick={() => onBook?.(sessionId)}
        >
          Book spot (1-click)
        </Button>
      )}
    </Stack>
  )
}

/**
 * Weekly group class schedule board filterable by modality, instructor, branch,
 * and day of the week, with live remaining-spot counters, 1-click booking, and waitlist.
 */
export function ClassScheduleBoard({
  sessions,
  initialBookedIds = [],
  initialWaitlistedIds = [],
  onBookingChange,
  onWaitlistChange,
  title = 'Weekly Class Schedule',
  description = 'Filter by modality, instructor, or studio branch and reserve your spot in one click.',
  className,
}: ClassScheduleBoardProps) {
  const [selectedModality, setSelectedModality] = useState<'all' | FitnessModality>('all')
  const [selectedInstructor, setSelectedInstructor] = useState<string>('all')
  const [selectedBranch, setSelectedBranch] = useState<string>('all')
  const [selectedDay, setSelectedDay] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [bookedIds, setBookedIds] = useState<string[]>(() => [...initialBookedIds])
  const [waitlistedIds, setWaitlistedIds] = useState<string[]>(() => [...initialWaitlistedIds])
  const [statusMessage, setStatusMessage] = useState<string | null>(null)

  const instructorOptions = useMemo<SelectOption[]>(() => {
    const unique = Array.from(new Set(sessions.map((s) => s.instructor))).sort()
    return [
      { label: 'All instructors', value: 'all' },
      ...unique.map((name) => ({ label: name, value: name })),
    ]
  }, [sessions])

  const branchOptions = useMemo<SelectOption[]>(() => {
    const unique = Array.from(new Set(sessions.map((s) => s.branch))).sort()
    return [
      { label: 'All branches', value: 'all' },
      ...unique.map((branch) => ({ label: branch, value: branch })),
    ]
  }, [sessions])

  const filteredSessions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return sessions.filter((session) => {
      if (selectedModality !== 'all' && session.modality !== selectedModality) return false
      if (selectedInstructor !== 'all' && session.instructor !== selectedInstructor) return false
      if (selectedBranch !== 'all' && session.branch !== selectedBranch) return false
      if (selectedDay !== 'all' && session.day !== selectedDay) return false
      if (query) {
        const haystack = `${session.title} ${session.instructor} ${session.branch}`.toLowerCase()
        if (!haystack.includes(query)) return false
      }
      return true
    })
  }, [sessions, selectedModality, selectedInstructor, selectedBranch, selectedDay, searchQuery])

  const handleBook = (session: FitnessClassSession) => {
    setBookedIds((prev) => (prev.includes(session.id) ? prev : [...prev, session.id]))
    setWaitlistedIds((prev) => prev.filter((id) => id !== session.id))
    setStatusMessage(
      `Spot confirmed for ${session.title} (${session.day} at ${session.startTime}) with ${session.instructor}.`,
    )
    onBookingChange?.(session.id, true)
  }

  const handleCancelBooking = (session: FitnessClassSession) => {
    setBookedIds((prev) => prev.filter((id) => id !== session.id))
    setStatusMessage(`Reservation cancelled for ${session.title}.`)
    onBookingChange?.(session.id, false)
  }

  const handleJoinWaitlist = (session: FitnessClassSession) => {
    setWaitlistedIds((prev) => (prev.includes(session.id) ? prev : [...prev, session.id]))
    setStatusMessage(
      `Added to the waitlist for ${session.title} (${session.day} at ${session.startTime}).`,
    )
    onWaitlistChange?.(session.id, true)
  }

  const handleLeaveWaitlist = (session: FitnessClassSession) => {
    setWaitlistedIds((prev) => prev.filter((id) => id !== session.id))
    setStatusMessage(`Removed from the waitlist for ${session.title}.`)
    onWaitlistChange?.(session.id, false)
  }

  const resetFilters = () => {
    setSelectedModality('all')
    setSelectedInstructor('all')
    setSelectedBranch('all')
    setSelectedDay('all')
    setSearchQuery('')
  }

  return (
    <Region aria-label={title} className={cn('w-full', className)}>
      <Stack space={6}>
        <Stack
          direction={{ mobile: 'column', tablet: 'row' }}
          align="start"
          justify="between"
          space={4}
        >
          <Stack space={1}>
            <Heading level={2} variant="title-2">
              {title}
            </Heading>
            <Text variant="body-small" color="muted">
              {description}
            </Text>
          </Stack>
          <Inline align="center" space={2}>
            <Badge tone="primary">{bookedIds.length} booked</Badge>
            {waitlistedIds.length > 0 ? (
              <Badge tone="warning">{waitlistedIds.length} waitlisted</Badge>
            ) : null}
          </Inline>
        </Stack>

        {statusMessage ? (
          <Alert title="Schedule updated" tone="success">
            {statusMessage}
          </Alert>
        ) : null}

        <Card variant="outlined" className="p-4">
          <Stack space={4}>
            <Inline space={2} verticalSpace={2} wrap aria-label="Filter by modality">
              {MODALITY_FILTER_OPTIONS.map((option) => {
                const isActive = selectedModality === option.value
                return (
                  <Button
                    key={option.value}
                    type="button"
                    size="sm"
                    variant={isActive ? 'primary' : 'tertiary'}
                    aria-pressed={isActive}
                    onClick={() => setSelectedModality(option.value)}
                  >
                    {option.label}
                  </Button>
                )
              })}
            </Inline>

            <Grid columns={{ mobile: 1, tablet: 2, desktop: 4 }} space={3}>
              <Input
                label="Search class"
                placeholder="Class, coach, or studio..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                prefix={<Icon icon={SearchIcon} size="sm" tone="muted" />}
              />
              <Select
                label="Instructor"
                options={instructorOptions}
                value={selectedInstructor}
                onValueChange={(val) => setSelectedInstructor(val ?? 'all')}
              />
              <Select
                label="Branch"
                options={branchOptions}
                value={selectedBranch}
                onValueChange={(val) => setSelectedBranch(val ?? 'all')}
              />
              <Select
                label="Day of week"
                options={DAY_OPTIONS}
                value={selectedDay}
                onValueChange={(val) => setSelectedDay(val ?? 'all')}
              />
            </Grid>
          </Stack>
        </Card>

        {filteredSessions.length === 0 ? (
          <EmptyState
            title="No classes match your filters"
            description="Try clearing a modality, instructor, or branch filter to see more sessions."
            action={
              <Button type="button" variant="secondary" size="sm" onClick={resetFilters}>
                Clear all filters
              </Button>
            }
          />
        ) : (
          <Grid columns={{ mobile: 1, tablet: 2, desktop: 3 }} space={4}>
            {filteredSessions.map((session) => {
              const meta = MODALITY_META[session.modality]
              const isBooked = bookedIds.includes(session.id)
              const isWaitlisted = waitlistedIds.includes(session.id)
              const wasInitiallyBooked = initialBookedIds.includes(session.id)
              const wasInitiallyWaitlisted = initialWaitlistedIds.includes(session.id)

              // Adjust remaining spots relative to initial state when user toggles 1-click booking
              const adjustedSpotsRemaining = Math.max(
                0,
                session.spotsRemaining + (wasInitiallyBooked ? 1 : 0) - (isBooked ? 1 : 0),
              )
              const adjustedWaitlistCount = Math.max(
                0,
                (session.waitlistCount ?? 0) -
                  (wasInitiallyWaitlisted ? 1 : 0) +
                  (isWaitlisted ? 1 : 0),
              )

              return (
                <Article
                  key={session.id}
                  aria-label={`${session.title} on ${session.day} at ${session.startTime}`}
                >
                  <Card as="div" variant="elevated" className="h-full p-4">
                    <Stack space={4} justify="between" className="h-full">
                      <Stack space={3}>
                        <Stack direction="row" align="center" justify="between" space={2}>
                          <Badge tone={meta.tone}>
                            <Icon icon={meta.icon} size="xs" />
                            <Span>{meta.label}</Span>
                          </Badge>
                          {session.level ? (
                            <Badge tone="neutral" appearance="outline">
                              {session.level}
                            </Badge>
                          ) : null}
                        </Stack>

                        <Stack space={1}>
                          <Heading level={3} variant="title-3">
                            {session.title}
                          </Heading>
                          <Inline align="center" space={1.5}>
                            <Icon icon={UserIcon} size="xs" tone="muted" />
                            <Text variant="body-small" color="muted">
                              {session.instructor}
                            </Text>
                          </Inline>
                        </Stack>

                        <Box padding={3} background="muted" radius="md">
                          <Stack space={1.5}>
                            <Inline align="center" space={2}>
                              <Icon icon={CalendarIcon} size="xs" tone="muted" />
                              <Text variant="caption" className="font-medium">
                                {session.day} • {session.startTime} ({session.durationMinutes} min)
                              </Text>
                            </Inline>
                            <Inline align="center" space={2}>
                              <Icon icon={MapPinIcon} size="xs" tone="muted" />
                              <Text variant="caption" color="muted">
                                {session.branch}
                              </Text>
                            </Inline>
                            <Inline align="center" space={2}>
                              <Icon icon={ClockIcon} size="xs" tone="muted" />
                              <Text variant="caption" color="muted">
                                Check-in opens 15 min before
                              </Text>
                            </Inline>
                          </Stack>
                        </Box>
                      </Stack>

                      <SpotBooking
                        sessionId={session.id}
                        classTitle={session.title}
                        capacity={session.capacity}
                        spotsRemaining={adjustedSpotsRemaining}
                        waitlistCount={adjustedWaitlistCount}
                        booked={isBooked}
                        waitlisted={isWaitlisted}
                        onBook={() => handleBook(session)}
                        onCancelBooking={() => handleCancelBooking(session)}
                        onJoinWaitlist={() => handleJoinWaitlist(session)}
                        onLeaveWaitlist={() => handleLeaveWaitlist(session)}
                      />
                    </Stack>
                  </Card>
                </Article>
              )
            })}
          </Grid>
        )}
      </Stack>
    </Region>
  )
}
