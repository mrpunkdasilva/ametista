import {
  Building2,
  Car,
  Coffee,
  Home,
  MapPin,
  Minus,
  PawPrint,
  Plus,
  Search,
  Sparkles,
  Users,
  Waves,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { useState } from 'react'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { DateRangePicker, type DateRangeValue } from '../../components/date-picker/date-picker'
import { Input } from '../../components/input/input'
import { Popover } from '../../components/popover/popover'
import { useControllableState } from '../../hooks'
import { cn } from '../../lib/cn'
import { Box, Grid, Inline, Region, Span, Stack, Text } from '../../primitives'

export type StayCategoryId =
  | 'oceanfront'
  | 'pousadas'
  | 'apartments'
  | 'penthouses'
  | 'pool'
  | 'pet-friendly'
  | 'breakfast'
  | 'parking'

export interface StayCategoryOption {
  id: StayCategoryId
  label: string
  icon: ReactNode
}

export const STAY_CATEGORIES: readonly StayCategoryOption[] = [
  { id: 'oceanfront', label: 'Oceanfront', icon: <Waves aria-hidden="true" className="size-3.5" /> },
  { id: 'pousadas', label: 'Pousadas', icon: <Home aria-hidden="true" className="size-3.5" /> },
  { id: 'apartments', label: 'Apartments', icon: <Building2 aria-hidden="true" className="size-3.5" /> },
  { id: 'penthouses', label: 'Penthouses', icon: <Sparkles aria-hidden="true" className="size-3.5" /> },
  { id: 'pool', label: 'Pool', icon: <Waves aria-hidden="true" className="size-3.5" /> },
  { id: 'pet-friendly', label: 'Pet-friendly', icon: <PawPrint aria-hidden="true" className="size-3.5" /> },
  { id: 'breakfast', label: 'Breakfast', icon: <Coffee aria-hidden="true" className="size-3.5" /> },
  { id: 'parking', label: 'Parking', icon: <Car aria-hidden="true" className="size-3.5" /> },
]

export interface GuestCounts {
  adults: number
  children: number
  pets: number
}

export interface StaySearchQuery {
  destination: string
  dateRange: DateRangeValue
  guests: GuestCounts
  categories: StayCategoryId[]
}

export interface StaySearchBarProps {
  /** Controlled destination/beach search value. */
  destination?: string
  /** Initial destination value when uncontrolled. */
  defaultDestination?: string
  /** Callback fired when destination changes. */
  onDestinationChange?: (destination: string) => void
  /** Controlled check-in / check-out date range. */
  dateRange?: DateRangeValue
  /** Initial check-in / check-out date range when uncontrolled. */
  defaultDateRange?: DateRangeValue
  /** Callback fired when date range changes. */
  onDateRangeChange?: (range: DateRangeValue) => void
  /** Minimum selectable ISO date. */
  minDate?: string
  /** Maximum selectable ISO date. */
  maxDate?: string
  /** Seasonal minimum stay in nights shown as guidance. */
  minNights?: number
  /** Controlled guest counts. */
  guests?: GuestCounts
  /** Initial guest counts when uncontrolled. */
  defaultGuests?: GuestCounts
  /** Callback fired when guest counts change. */
  onGuestsChange?: (guests: GuestCounts) => void
  /** Maximum number of adults allowed. */
  maxAdults?: number
  /** Maximum number of children allowed. */
  maxChildren?: number
  /** Maximum number of pets allowed. */
  maxPets?: number
  /** Controlled active category pills. */
  selectedCategories?: readonly StayCategoryId[]
  /** Initial active category pills when uncontrolled. */
  defaultSelectedCategories?: readonly StayCategoryId[]
  /** Callback fired when category filters change. */
  onCategoriesChange?: (categories: StayCategoryId[]) => void
  /** Available category options (defaults to STAY_CATEGORIES). */
  categories?: readonly StayCategoryOption[]
  /** Callback fired when the search action is submitted. */
  onSearch?: (query: StaySearchQuery) => void
  /** Accessible label for the search landmark region. */
  ariaLabel?: string
  className?: string
}

interface GuestStepperRowProps {
  label: string
  description: string
  value: number
  min: number
  max: number
  onChange: (next: number) => void
}

function GuestStepperRow({ label, description, value, min, max, onChange }: GuestStepperRowProps) {
  return (
    <Box className="flex items-center justify-between gap-4 py-2">
      <Stack space={0}>
        <Text variant="body-small" className="font-semibold text-am-foreground">
          {label}
        </Text>
        <Text variant="caption" color="muted">
          {description}
        </Text>
      </Stack>

      <Inline space={2} align="center">
        <Button
          size="sm"
          variant="tertiary"
          aria-label={`Decrease ${label}`}
          disabled={value <= min}
          onClick={() => onChange(Math.max(min, value - 1))}
          className="size-8 p-0"
        >
          <Minus aria-hidden="true" className="size-3.5" />
        </Button>
        <Span className="min-w-6 text-center text-sm font-semibold tabular-nums">{value}</Span>
        <Button
          size="sm"
          variant="tertiary"
          aria-label={`Increase ${label}`}
          disabled={value >= max}
          onClick={() => onChange(Math.min(max, value + 1))}
          className="size-8 p-0"
        >
          <Plus aria-hidden="true" className="size-3.5" />
        </Button>
      </Inline>
    </Box>
  )
}

function formatGuestSummary(guests: GuestCounts): string {
  const parts: string[] = [`${guests.adults} ${guests.adults === 1 ? 'adult' : 'adults'}`]
  if (guests.children > 0) {
    parts.push(`${guests.children} ${guests.children === 1 ? 'child' : 'children'}`)
  }
  if (guests.pets > 0) {
    parts.push(`${guests.pets} ${guests.pets === 1 ? 'pet' : 'pets'}`)
  }
  return parts.join(', ')
}

/**
 * Hospitality search bar with destination/beach lookup, check-in/out range picker,
 * granular guest counters (Adults, Children, Pets), and category filter pills.
 */
export function StaySearchBar({
  destination,
  defaultDestination = '',
  onDestinationChange,
  dateRange,
  defaultDateRange = {},
  onDateRangeChange,
  minDate,
  maxDate,
  minNights,
  guests,
  defaultGuests = { adults: 2, children: 0, pets: 0 },
  onGuestsChange,
  maxAdults = 12,
  maxChildren = 8,
  maxPets = 4,
  selectedCategories,
  defaultSelectedCategories = [],
  onCategoriesChange,
  categories = STAY_CATEGORIES,
  onSearch,
  ariaLabel = 'Search stays and accommodations',
  className,
}: StaySearchBarProps) {
  const [currentDestination, setCurrentDestination] = useControllableState<string>({
    value: destination,
    defaultValue: defaultDestination,
    onChange: onDestinationChange,
  })

  const [currentDateRange, setCurrentDateRange] = useControllableState<DateRangeValue>({
    value: dateRange,
    defaultValue: defaultDateRange,
    onChange: onDateRangeChange,
  })

  const [currentGuests, setCurrentGuests] = useControllableState<GuestCounts>({
    value: guests,
    defaultValue: defaultGuests,
    onChange: onGuestsChange,
  })

  const [currentCategories, setCurrentCategories] = useControllableState<StayCategoryId[]>({
    value: selectedCategories ? [...selectedCategories] : undefined,
    defaultValue: [...defaultSelectedCategories],
    onChange: onCategoriesChange,
  })

  const [rangeError, setRangeError] = useState<string | undefined>(undefined)

  const handleDateRangeChange = (nextRange: DateRangeValue) => {
    setCurrentDateRange(nextRange)
    if (minNights && nextRange.start && nextRange.end) {
      const startMs = new Date(`${nextRange.start}T00:00:00`).getTime()
      const endMs = new Date(`${nextRange.end}T00:00:00`).getTime()
      const diffDays = Math.round((endMs - startMs) / (1000 * 60 * 60 * 24))
      if (diffDays > 0 && diffDays < minNights) {
        setRangeError(`Seasonal minimum stay is ${minNights} nights.`)
        return
      }
    }
    setRangeError(undefined)
  }

  const toggleCategory = (id: StayCategoryId) => {
    const exists = currentCategories.includes(id)
    const next = exists
      ? currentCategories.filter((item) => item !== id)
      : [...currentCategories, id]
    setCurrentCategories(next)
  }

  const handleSearch = () => {
    onSearch?.({
      destination: currentDestination,
      dateRange: currentDateRange,
      guests: currentGuests,
      categories: currentCategories,
    })
  }

  return (
    <Region
      aria-label={ariaLabel}
      className={cn(
        'rounded-am-lg border border-am-border bg-am-surface p-4 shadow-am-sm sm:p-5',
        className,
      )}
    >
      <Stack space={4}>
        <Grid columns={1} space={3} className="lg:grid-cols-[1.4fr_1.4fr_1fr_auto] lg:items-end">
          <Input
            label="Destination or beach"
            placeholder="e.g. Praia do Rosa, Florianópolis"
            value={currentDestination}
            onChange={(event) => setCurrentDestination(event.target.value)}
            prefix={<MapPin aria-hidden="true" className="size-4 text-am-muted" />}
          />

          <DateRangePicker
            label="Check-in / Check-out"
            value={currentDateRange}
            onChange={handleDateRangeChange}
            minDate={minDate}
            maxDate={maxDate}
            error={rangeError}
            hint={
              !rangeError && minNights
                ? `Minimum ${minNights} nights in high season`
                : undefined
            }
          />

          <Stack space={1}>
            <Text variant="caption" className="font-medium text-am-foreground">
              Guests
            </Text>
            <Popover
              title="Guests & pets"
              description="Adjust adults, children, and pets for your stay."
              trigger={
                <Button
                  variant="tertiary"
                  fullWidth
                  startIcon={<Users aria-hidden="true" className="size-4 text-am-muted" />}
                  className="justify-start font-normal"
                  aria-label={`Guests: ${formatGuestSummary(currentGuests)}`}
                >
                  <Span className="truncate">{formatGuestSummary(currentGuests)}</Span>
                </Button>
              }
            >
              <Stack space={1}>
                <GuestStepperRow
                  label="Adults"
                  description="Ages 13 or above"
                  value={currentGuests.adults}
                  min={1}
                  max={maxAdults}
                  onChange={(adults) => setCurrentGuests({ ...currentGuests, adults })}
                />
                <GuestStepperRow
                  label="Children"
                  description="Ages 2–12"
                  value={currentGuests.children}
                  min={0}
                  max={maxChildren}
                  onChange={(children) => setCurrentGuests({ ...currentGuests, children })}
                />
                <GuestStepperRow
                  label="Pets"
                  description="Service animals & small pets"
                  value={currentGuests.pets}
                  min={0}
                  max={maxPets}
                  onChange={(pets) => setCurrentGuests({ ...currentGuests, pets })}
                />
              </Stack>
            </Popover>
          </Stack>

          <Button
            size="md"
            onClick={handleSearch}
            startIcon={<Search aria-hidden="true" className="size-4" />}
            className="w-full lg:w-auto"
          >
            Search stays
          </Button>
        </Grid>

        <Box className="flex items-center justify-between gap-3 border-t border-am-border pt-3">
          <Inline
            space={2}
            wrap
            role="group"
            aria-label="Stay categories"
            className="flex-1"
          >
            {categories.map((category) => {
              const active = currentCategories.includes(category.id)
              return (
                <Button
                  key={category.id}
                  size="sm"
                  variant={active ? 'primary' : 'tertiary'}
                  aria-pressed={active}
                  startIcon={category.icon}
                  onClick={() => toggleCategory(category.id)}
                  className="rounded-full"
                >
                  {category.label}
                </Button>
              )
            })}
          </Inline>

          {currentCategories.length > 0 ? (
            <Badge tone="primary" className="shrink-0">
              {currentCategories.length} active
            </Badge>
          ) : null}
        </Box>
      </Stack>
    </Region>
  )
}
