import {
  BedDouble,
  Car,
  Check,
  ChevronLeft,
  ChevronRight,
  Coffee,
  Heart,
  MapPin,
  ShieldCheck,
  Sparkles,
  Umbrella,
  Users,
  Wifi,
  Waves,
} from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card } from '../../components/card/card'
import { Dialog } from '../../components/dialog/dialog'
import { Divider } from '../../components/divider/divider'
import { RadioGroup } from '../../components/radio-group/radio-group'
import { Rating } from '../../components/rating/rating'
import { Tabs, type TabItem } from '../../components/tabs/tabs'
import { useControllableState } from '../../hooks'
import { cn } from '../../lib/cn'
import { Box, Heading, Inline, List, ListItem, Span, Stack, Text } from '../../primitives'

export type RatePlanId = 'room-only' | 'breakfast' | 'refundable'

export interface RoomRateOption {
  id: RatePlanId
  label: string
  description: string
  nightlyRate: number
  badge?: string
}

export interface RoomUnitOption {
  id: string
  name: string
  capacitySummary: string
  availableCount?: number
  rates: readonly RoomRateOption[]
}

export interface RoomRateSelectorProps {
  /** Available room or apartment units to compare. */
  units: readonly RoomUnitOption[]
  /** Currently selected unit ID. */
  selectedUnitId?: string
  /** Currently selected rate plan ID. */
  selectedRateId?: RatePlanId
  /** Callback fired when a unit + rate plan is selected. */
  onSelectRate?: (unitId: string, rateId: RatePlanId) => void
  /** Currency formatter (defaults to BRL). */
  formatCurrency?: (amount: number) => string
  className?: string
}

function defaultFormatBRL(amount: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amount)
}

/**
 * Comparative selector for pousada rooms or beach building units with
 * selectable rate plans (Room only, With breakfast, Refundable).
 */
export function RoomRateSelector({
  units,
  selectedUnitId,
  selectedRateId,
  onSelectRate,
  formatCurrency = defaultFormatBRL,
  className,
}: RoomRateSelectorProps) {
  const [activeUnitId, setActiveUnitId] = useState<string>(selectedUnitId ?? units[0]?.id ?? '')
  const [activeRates, setActiveRates] = useState<Record<string, RatePlanId>>(() => {
    const initial: Record<string, RatePlanId> = {}
    for (const unit of units) {
      initial[unit.id] = selectedRateId ?? unit.rates[0]?.id ?? 'room-only'
    }
    return initial
  })

  return (
    <Stack space={3} className={className}>
      <Heading level={4} className="text-sm font-semibold text-am-foreground">
        Available units &amp; rate plans
      </Heading>

      <Stack space={3}>
        {units.map((unit) => {
          const unitRateId =
            unit.id === activeUnitId && selectedRateId
              ? selectedRateId
              : (activeRates[unit.id] ?? unit.rates[0]?.id ?? 'room-only')
          const chosenRate = unit.rates.find((r) => r.id === unitRateId) ?? unit.rates[0]
          const isSelectedUnit = (selectedUnitId ?? activeUnitId) === unit.id

          return (
            <Box
              key={unit.id}
              className={cn(
                'rounded-am-md border p-3.5 transition-colors',
                isSelectedUnit
                  ? 'border-am-primary bg-am-surface'
                  : 'border-am-border bg-am-surface-muted/40',
              )}
            >
              <Stack space={3}>
                <Box className="flex flex-wrap items-start justify-between gap-2">
                  <Stack space={0.5}>
                    <Inline space={2} align="center">
                      <Text variant="body-small" className="font-semibold text-am-foreground">
                        {unit.name}
                      </Text>
                      {unit.availableCount !== undefined ? (
                        <Badge tone={unit.availableCount <= 2 ? 'warning' : 'neutral'}>
                          {unit.availableCount} left
                        </Badge>
                      ) : null}
                    </Inline>
                    <Text variant="caption" color="muted">
                      {unit.capacitySummary}
                    </Text>
                  </Stack>

                  {chosenRate ? (
                    <Stack space={0} align="end">
                      <Span className="text-base font-bold text-am-foreground">
                        {formatCurrency(chosenRate.nightlyRate)}
                      </Span>
                      <Text variant="caption" color="muted">
                        per night
                      </Text>
                    </Stack>
                  ) : null}
                </Box>

                <RadioGroup
                  label={`Rate plan for ${unit.name}`}
                  orientation="horizontal"
                  variant="card"
                  value={unitRateId}
                  onValueChange={(nextRate) => {
                    const typedRate = nextRate as RatePlanId
                    setActiveUnitId(unit.id)
                    setActiveRates((prev) => ({ ...prev, [unit.id]: typedRate }))
                    onSelectRate?.(unit.id, typedRate)
                  }}
                  options={unit.rates.map((rate) => ({
                    value: rate.id,
                    label: `${rate.label} (${formatCurrency(rate.nightlyRate)})`,
                    description: rate.description,
                  }))}
                />

                <Box className="flex justify-end">
                  <Button
                    size="sm"
                    variant={isSelectedUnit ? 'primary' : 'secondary'}
                    onClick={() => {
                      setActiveUnitId(unit.id)
                      onSelectRate?.(unit.id, unitRateId)
                    }}
                    startIcon={
                      isSelectedUnit ? <Check aria-hidden="true" className="size-3.5" /> : undefined
                    }
                  >
                    {isSelectedUnit ? 'Selected' : 'Select unit'}
                  </Button>
                </Box>
              </Stack>
            </Box>
          )
        })}
      </Stack>
    </Stack>
  )
}

export interface AccommodationImage {
  src: string
  alt: string
}

export interface AccommodationBadge {
  label: string
  tone?: 'neutral' | 'primary' | 'success' | 'warning'
}

export type AmenityGroupKey = 'beach' | 'remote-work' | 'kitchen' | 'safety'

export interface CategorizedAmenities {
  beach?: readonly string[]
  'remote-work'?: readonly string[]
  kitchen?: readonly string[]
  safety?: readonly string[]
}

export interface PointOfInterest {
  name: string
  distance: string
  category?: string
}

export interface AccommodationCardProps {
  /** Accommodation title (e.g. "Pousada Mar Azul — Suite 201"). */
  title: string
  /** Location / beach name. */
  location: string
  /** Photo gallery items. */
  images: readonly AccommodationImage[]
  /** Top badges (e.g. Oceanfront, Superhost, Free cancellation). */
  badges?: readonly AccommodationBadge[]
  /** Average rating from 0 to 5. */
  rating?: number
  /** Total number of reviews. */
  reviewCount?: number
  /** Maximum guests. */
  guests: number
  /** Number of bedrooms. */
  bedrooms: number
  /** Number of bathrooms. */
  bathrooms: number
  /** Quick highlight amenity labels with optional icons. */
  highlights?: readonly { label: string; icon?: ReactNode }[]
  /** Nightly rate in currency units. */
  nightlyRate: number
  /** Number of nights used to compute stay total. */
  nights?: number
  /** Controlled favorite state. */
  favorite?: boolean
  /** Initial favorite state when uncontrolled. */
  defaultFavorite?: boolean
  /** Callback fired when favorite toggle is pressed. */
  onFavoriteChange?: (favorite: boolean) => void
  /** Categorized amenities shown in the details modal. */
  amenities?: CategorizedAmenities
  /** Nearby points of interest with walking/driving distance. */
  pointsOfInterest?: readonly PointOfInterest[]
  /** Optional unit/rate plans for pousadas or multi-unit buildings. */
  units?: readonly RoomUnitOption[]
  /** Callback fired when user selects a unit & rate plan or clicks Book. */
  onSelectAccommodation?: (unitId?: string, rateId?: RatePlanId) => void
  /** Currency formatter (defaults to BRL). */
  formatCurrency?: (amount: number) => string
  /** Whether the card is highlighted (e.g. synced with map pin). */
  highlighted?: boolean
  onMouseEnter?: () => void
  onMouseLeave?: () => void
  className?: string
}

const DEFAULT_AMENITIES: CategorizedAmenities = {
  beach: ['Direct beach access', 'Beach chairs & umbrella', 'Outdoor freshwater shower'],
  'remote-work': ['300 Mbps fiber Wi-Fi', 'Ergonomic desk & chair', 'Backup power outlet'],
  kitchen: ['Full induction kitchen', 'Espresso machine', 'Filtered water dispenser'],
  safety: ['Smart lock self check-in', '24h concierge', 'Smoke & CO detectors'],
}

const DEFAULT_POIS: readonly PointOfInterest[] = [
  { name: 'Main Beach Boardwalk', distance: '120 m (2 min walk)', category: 'Beach' },
  { name: 'Artisanal Bakery & Café', distance: '350 m (4 min walk)', category: 'Dining' },
  { name: 'Coastal Trailhead', distance: '900 m (11 min walk)', category: 'Nature' },
]

/**
 * Hospitality accommodation card featuring a lazy-loaded photo gallery,
 * accessible favorite toggle (`aria-pressed`), capacity metadata, categorized
 * amenities & POI proximity dialog, and optional comparative `RoomRateSelector`.
 */
export function AccommodationCard({
  title,
  location,
  images,
  badges = [],
  rating = 4.9,
  reviewCount = 42,
  guests,
  bedrooms,
  bathrooms,
  highlights = [
    { label: 'Oceanfront', icon: <Waves aria-hidden="true" className="size-3.5" /> },
    { label: 'Fast Wi-Fi', icon: <Wifi aria-hidden="true" className="size-3.5" /> },
    { label: 'Breakfast', icon: <Coffee aria-hidden="true" className="size-3.5" /> },
    { label: 'Parking', icon: <Car aria-hidden="true" className="size-3.5" /> },
  ],
  nightlyRate,
  nights = 1,
  favorite,
  defaultFavorite = false,
  onFavoriteChange,
  amenities = DEFAULT_AMENITIES,
  pointsOfInterest = DEFAULT_POIS,
  units,
  onSelectAccommodation,
  formatCurrency = defaultFormatBRL,
  highlighted = false,
  onMouseEnter,
  onMouseLeave,
  className,
}: AccommodationCardProps) {
  const [photoIndex, setPhotoIndex] = useState(0)
  const [isFavorite, setIsFavorite] = useControllableState<boolean>({
    value: favorite,
    defaultValue: defaultFavorite,
    onChange: onFavoriteChange,
  })
  const [selectedUnitId, setSelectedUnitId] = useState<string | undefined>(units?.[0]?.id)
  const [selectedRateId, setSelectedRateId] = useState<RatePlanId | undefined>(
    units?.[0]?.rates[0]?.id,
  )

  const currentImage = images[photoIndex] ?? images[0]
  const totalStayPrice = nightlyRate * Math.max(1, nights)

  const amenityTabs: TabItem[] = [
    {
      value: 'beach',
      label: 'Beach',
      content: (
        <List className="space-y-2 pt-3">
          {(amenities.beach ?? []).map((item) => (
            <ListItem key={item} className="flex items-center gap-2 text-sm text-am-foreground">
              <Umbrella aria-hidden="true" className="size-4 shrink-0 text-am-primary" />
              <Span>{item}</Span>
            </ListItem>
          ))}
        </List>
      ),
    },
    {
      value: 'remote-work',
      label: 'Remote work',
      content: (
        <List className="space-y-2 pt-3">
          {(amenities['remote-work'] ?? []).map((item) => (
            <ListItem key={item} className="flex items-center gap-2 text-sm text-am-foreground">
              <Wifi aria-hidden="true" className="size-4 shrink-0 text-am-primary" />
              <Span>{item}</Span>
            </ListItem>
          ))}
        </List>
      ),
    },
    {
      value: 'kitchen',
      label: 'Kitchen',
      content: (
        <List className="space-y-2 pt-3">
          {(amenities.kitchen ?? []).map((item) => (
            <ListItem key={item} className="flex items-center gap-2 text-sm text-am-foreground">
              <Coffee aria-hidden="true" className="size-4 shrink-0 text-am-primary" />
              <Span>{item}</Span>
            </ListItem>
          ))}
        </List>
      ),
    },
    {
      value: 'safety',
      label: 'Safety',
      content: (
        <List className="space-y-2 pt-3">
          {(amenities.safety ?? []).map((item) => (
            <ListItem key={item} className="flex items-center gap-2 text-sm text-am-foreground">
              <ShieldCheck aria-hidden="true" className="size-4 shrink-0 text-am-primary" />
              <Span>{item}</Span>
            </ListItem>
          ))}
        </List>
      ),
    },
  ]

  const prevPhoto = () => {
    if (images.length <= 1) return
    setPhotoIndex((prev) => (prev - 1 + images.length) % images.length)
  }

  const nextPhoto = () => {
    if (images.length <= 1) return
    setPhotoIndex((prev) => (prev + 1) % images.length)
  }

  return (
    <Card
      variant={highlighted ? 'interactive' : 'elevated'}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className={cn(
        'h-full min-w-0 justify-between transition-shadow',
        highlighted && 'border-am-primary ring-2 ring-am-primary/25 shadow-am-md',
        className,
      )}
    >
      <Card.MediaFrame
        topLeft={
          badges.length > 0 ? (
            <Inline space={1.5} wrap>
              {badges.map((badge) => (
                <Badge key={badge.label} tone={badge.tone ?? 'neutral'} appearance="solid">
                  {badge.label}
                </Badge>
              ))}
            </Inline>
          ) : undefined
        }
        topRight={
          <Button
            size="sm"
            variant={isFavorite ? 'primary' : 'secondary'}
            aria-pressed={isFavorite}
            aria-label={isFavorite ? `Remove ${title} from favorites` : `Save ${title} to favorites`}
            onClick={() => setIsFavorite(!isFavorite)}
            className="size-8 rounded-full p-0"
          >
            <Heart
              aria-hidden="true"
              className={cn('size-4', isFavorite && 'fill-current')}
            />
          </Button>
        }
        className="aspect-[4/3] w-full"
      >
        {currentImage ? (
          <Card.Media
            src={currentImage.src}
            alt={currentImage.alt}
            aspectRatio="4/3"
            loading="lazy"
            className="h-full w-full object-cover"
          />
        ) : (
          <Stack space={2} align="center" justify="center" className="h-full text-am-muted">
            <BedDouble aria-hidden="true" className="size-10" />
            <Text variant="caption">No photo available</Text>
          </Stack>
        )}

        {images.length > 1 ? (
          <Box className="absolute inset-x-2 bottom-2 z-10 flex items-center justify-between gap-2">
            <Button
              size="sm"
              variant="secondary"
              aria-label="Previous photo"
              onClick={prevPhoto}
              className="size-7 rounded-full p-0 opacity-90"
            >
              <ChevronLeft aria-hidden="true" className="size-4" />
            </Button>
            <Badge tone="neutral" appearance="solid">
              {photoIndex + 1} / {images.length}
            </Badge>
            <Button
              size="sm"
              variant="secondary"
              aria-label="Next photo"
              onClick={nextPhoto}
              className="size-7 rounded-full p-0 opacity-90"
            >
              <ChevronRight aria-hidden="true" className="size-4" />
            </Button>
          </Box>
        ) : null}
      </Card.MediaFrame>

      <Card.Content className="flex flex-1 flex-col justify-between gap-4 p-5">
        <Stack space={3}>
          <Box className="flex items-start justify-between gap-2">
            <Stack space={0.5} className="min-w-0">
              <Heading level={3} className="text-base font-semibold text-am-foreground">
                {title}
              </Heading>
              <Inline space={1} align="center" className="text-am-muted">
                <MapPin aria-hidden="true" className="size-3.5 shrink-0" />
                <Text variant="caption" color="muted" className="truncate">
                  {location}
                </Text>
              </Inline>
            </Stack>

            <Inline space={1.5} align="center" className="shrink-0">
              <Rating
                label={`Rating ${rating} out of 5`}
                hideLabel
                value={Math.round(rating)}
                readOnly
              />
              <Text variant="caption" className="font-semibold text-am-foreground">
                {rating.toFixed(1)} ({reviewCount})
              </Text>
            </Inline>
          </Box>

          <Inline space={2} align="center" className="text-xs text-am-muted">
            <Users aria-hidden="true" className="size-3.5" />
            <Span>
              {guests} {guests === 1 ? 'guest' : 'guests'} • {bedrooms}{' '}
              {bedrooms === 1 ? 'bedroom' : 'bedrooms'} • {bathrooms}{' '}
              {bathrooms === 1 ? 'bath' : 'baths'}
            </Span>
          </Inline>

          {highlights.length > 0 ? (
            <Inline space={1.5} wrap>
              {highlights.map((item) => (
                <Badge key={item.label} tone="neutral">
                  <Inline space={1} align="center">
                    {item.icon}
                    <Span>{item.label}</Span>
                  </Inline>
                </Badge>
              ))}
            </Inline>
          ) : null}

          {units && units.length > 0 ? (
            <>
              <Divider />
              <RoomRateSelector
                units={units}
                selectedUnitId={selectedUnitId}
                selectedRateId={selectedRateId}
                onSelectRate={(unitId, rateId) => {
                  setSelectedUnitId(unitId)
                  setSelectedRateId(rateId)
                }}
                formatCurrency={formatCurrency}
              />
            </>
          ) : null}
        </Stack>

        <Box className="flex flex-wrap items-end justify-between gap-3 border-t border-am-border pt-4">
          <Stack space={0}>
            <Inline space={1} align="baseline">
              <Span className="text-lg font-bold text-am-foreground">
                {formatCurrency(nightlyRate)}
              </Span>
              <Text variant="caption" color="muted">
                / night
              </Text>
            </Inline>
            {nights > 1 ? (
              <Text variant="caption" color="muted">
                {nights} nights total: {formatCurrency(totalStayPrice)}
              </Text>
            ) : null}
          </Stack>

          <Inline space={2}>
            <Dialog
              title={`${title} — Amenities & nearby`}
              description={`Explore categorized amenities and points of interest near ${location}.`}
              size="lg"
              trigger={
                <Button
                  size="sm"
                  variant="tertiary"
                  startIcon={<Sparkles aria-hidden="true" className="size-3.5" />}
                >
                  Amenities &amp; POI
                </Button>
              }
            >
              <Stack space={5}>
                <Tabs label="Amenity categories" items={amenityTabs} />

                <Divider />

                <Stack space={2}>
                  <Heading level={4} className="text-sm font-semibold text-am-foreground">
                    Points of Interest (POI)
                  </Heading>
                  <List className="space-y-2">
                    {pointsOfInterest.map((poi) => (
                      <ListItem
                        key={poi.name}
                        className="flex items-center justify-between gap-3 rounded-am-sm border border-am-border bg-am-surface-muted/40 px-3 py-2 text-sm"
                      >
                        <Inline space={2} align="center">
                          <MapPin aria-hidden="true" className="size-4 text-am-primary" />
                          <Span className="font-medium text-am-foreground">{poi.name}</Span>
                          {poi.category ? <Badge tone="neutral">{poi.category}</Badge> : null}
                        </Inline>
                        <Span className="text-xs font-medium text-am-muted">{poi.distance}</Span>
                      </ListItem>
                    ))}
                  </List>
                </Stack>
              </Stack>
            </Dialog>

            <Button
              size="sm"
              onClick={() => onSelectAccommodation?.(selectedUnitId, selectedRateId)}
            >
              Reserve
            </Button>
          </Inline>
        </Box>
      </Card.Content>
    </Card>
  )
}
