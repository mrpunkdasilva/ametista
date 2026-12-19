import { Check, Clock, Package, Plus, Search, Sparkles, Tag, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card } from '../../components/card/card'
import { Divider } from '../../components/divider/divider'
import { EmptyState } from '../../components/empty-state/empty-state'
import { Input } from '../../components/input/input'
import { Progress } from '../../components/progress/progress'
import { Select, type SelectOption } from '../../components/select/select'
import { cn } from '../../lib/cn'
import {
  Box,
  Grid,
  Heading,
  Inline,
  List,
  ListItem,
  Region,
  Span,
  Stack,
  Text,
} from '../../primitives'

export type BeautyServiceCategory =
  | 'Hair'
  | 'Beard'
  | 'Nails'
  | 'Facial Aesthetics'
  | 'Body Aesthetics'
  | 'Laser & Waxing'
  | 'Brow & Lash'
  | 'Spa & Massage'

export interface ServiceVariant {
  id: string
  label: string
  durationMinutes: number
  price: number
}

export interface BeautyServiceItem {
  id: string
  name: string
  description?: string
  category: BeautyServiceCategory
  durationMinutes: number
  price: number
  isStartingPrice?: boolean
  promoBadge?: string
  variants?: readonly ServiceVariant[]
}

export interface SessionPackageItem {
  id: string
  name: string
  usedSessions: number
  totalSessions: number
  expiresLabel?: string
}

export interface SelectedServiceEntry {
  serviceId: string
  variantId?: string
  name: string
  variantLabel?: string
  durationMinutes: number
  price: number
}

export interface ServiceCardProps {
  service: BeautyServiceItem
  selectedVariantId?: string
  isSelected?: boolean
  onSelectVariant?: (variantId: string) => void
  onToggleSelect?: (entry: SelectedServiceEntry) => void
  formatPrice?: (amount: number) => string
  className?: string
}

function defaultFormatPrice(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount)
}

export function formatServiceDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`
  const hours = Math.floor(minutes / 60)
  const remainder = minutes % 60
  return remainder === 0 ? `${hours}h` : `${hours}h${String(remainder).padStart(2, '0')}`
}

/**
 * Scannable beauty service card with duration, length/region variants, promotional day badge,
 * and selection toggle.
 */
export function ServiceCard({
  service,
  selectedVariantId,
  isSelected = false,
  onSelectVariant,
  onToggleSelect,
  formatPrice = defaultFormatPrice,
  className,
}: ServiceCardProps) {
  const activeVariant =
    service.variants?.find((variant) => variant.id === selectedVariantId) ?? service.variants?.[0]

  const effectiveDuration = activeVariant?.durationMinutes ?? service.durationMinutes
  const effectivePrice = activeVariant?.price ?? service.price

  const handleToggle = () => {
    onToggleSelect?.({
      serviceId: service.id,
      variantId: activeVariant?.id,
      name: service.name,
      variantLabel: activeVariant?.label,
      durationMinutes: effectiveDuration,
      price: effectivePrice,
    })
  }

  return (
    <Card
      variant={isSelected ? 'outlined' : 'elevated'}
      className={cn(
        'h-full justify-between transition-colors',
        isSelected && 'border-am-primary ring-1 ring-am-primary/20',
        className,
      )}
    >
      <Card.Content className="flex flex-1 flex-col justify-between gap-4 p-5">
        <Stack space={3}>
          <Inline space={2} align="center" wrap className="w-full justify-between">
            <Badge tone="neutral">{service.category}</Badge>
            {service.promoBadge ? (
              <Badge tone="success" appearance="solid">
                <Inline space={1} align="center">
                  <Tag aria-hidden="true" className="size-3" />
                  <Span>{service.promoBadge}</Span>
                </Inline>
              </Badge>
            ) : null}
          </Inline>

          <Stack space={1}>
            <Heading level={3} className="text-base font-semibold text-am-foreground">
              {service.name}
            </Heading>
            {service.description ? (
              <Text variant="caption" color="muted">
                {service.description}
              </Text>
            ) : null}
          </Stack>

          <Inline space={1.5} align="center" className="text-xs font-medium text-am-muted">
            <Clock aria-hidden="true" className="size-3.5" />
            <Span>{formatServiceDuration(effectiveDuration)}</Span>
          </Inline>

          {service.variants && service.variants.length > 0 ? (
            <Stack space={1.5}>
              <Text variant="caption" color="muted" className="font-medium">
                Length / Region
              </Text>
              <Inline space={1.5} wrap>
                {service.variants.map((variant) => {
                  const active = activeVariant?.id === variant.id
                  return (
                    <Button
                      key={variant.id}
                      size="sm"
                      variant={active ? 'primary' : 'secondary'}
                      aria-pressed={active}
                      onClick={() => onSelectVariant?.(variant.id)}
                    >
                      {variant.label}
                    </Button>
                  )
                })}
              </Inline>
            </Stack>
          ) : null}
        </Stack>

        <Box className="flex flex-wrap items-center justify-between gap-3 border-t border-am-border pt-4">
          <Stack space={0}>
            {service.isStartingPrice ? <Span className="text-xs text-am-muted">From</Span> : null}
            <Span className="text-lg font-bold text-am-foreground">
              {formatPrice(effectivePrice)}
            </Span>
          </Stack>

          <Button
            size="md"
            variant={isSelected ? 'secondary' : 'primary'}
            aria-pressed={isSelected}
            onClick={handleToggle}
            startIcon={
              isSelected ? (
                <Check aria-hidden="true" className="size-4 text-am-success" />
              ) : (
                <Plus aria-hidden="true" className="size-4" />
              )
            }
          >
            {isSelected ? 'Selected' : 'Select'}
          </Button>
        </Box>
      </Card.Content>
    </Card>
  )
}

export interface ServiceCatalogProps {
  /** Available beauty services. */
  services: readonly BeautyServiceItem[]
  /** Currently selected services in the combo builder. */
  selectedServices?: readonly SelectedServiceEntry[]
  /** Callback when a service is added or removed. */
  onSelectionChange?: (next: SelectedServiceEntry[]) => void
  /** Active client session packages. */
  packages?: readonly SessionPackageItem[]
  /** Callback when the user proceeds from the combo summary. */
  onContinue?: (selected: readonly SelectedServiceEntry[]) => void
  /** Currency formatter. */
  formatPrice?: (amount: number) => string
  className?: string
}

const ALL_CATEGORIES: readonly ('All' | BeautyServiceCategory)[] = [
  'All',
  'Hair',
  'Beard',
  'Nails',
  'Facial Aesthetics',
  'Body Aesthetics',
  'Laser & Waxing',
  'Brow & Lash',
  'Spa & Massage',
]

const DURATION_FILTER_OPTIONS: readonly SelectOption[] = [
  { label: 'Any duration', value: 'all' },
  { label: 'Up to 30 min', value: '30' },
  { label: 'Up to 60 min', value: '60' },
  { label: 'Over 60 min', value: '61+' },
]

/**
 * Sticky search and category-filtered beauty service catalog with variant selection,
 * automatic combo duration + price totalizer, and session package progress tracking.
 */
export function ServiceCatalog({
  services,
  selectedServices,
  onSelectionChange,
  packages = [],
  onContinue,
  formatPrice = defaultFormatPrice,
  className,
}: ServiceCatalogProps) {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<'All' | BeautyServiceCategory>('All')
  const [durationFilter, setDurationFilter] = useState<string>('all')
  const [variantMap, setVariantMap] = useState<Record<string, string>>({})
  const [internalSelected, setInternalSelected] = useState<SelectedServiceEntry[]>([])

  const currentSelected = selectedServices ?? internalSelected

  const updateSelected = (next: SelectedServiceEntry[]) => {
    if (selectedServices === undefined) {
      setInternalSelected(next)
    }
    onSelectionChange?.(next)
  }

  const availableCategories = useMemo(() => {
    const present = new Set(services.map((s) => s.category))
    return ALL_CATEGORIES.filter((cat) => cat === 'All' || present.has(cat))
  }, [services])

  const filteredServices = useMemo(() => {
    const query = search.trim().toLowerCase()
    return services.filter((service) => {
      if (category !== 'All' && service.category !== category) return false
      if (query) {
        const haystack =
          `${service.name} ${service.description ?? ''} ${service.category}`.toLowerCase()
        if (!haystack.includes(query)) return false
      }
      if (durationFilter === '30' && service.durationMinutes > 30) return false
      if (durationFilter === '60' && service.durationMinutes > 60) return false
      if (durationFilter === '61+' && service.durationMinutes <= 60) return false
      return true
    })
  }, [services, category, search, durationFilter])

  const totalDuration = currentSelected.reduce((acc, item) => acc + item.durationMinutes, 0)
  const totalPrice = currentSelected.reduce((acc, item) => acc + item.price, 0)

  const handleToggleService = (entry: SelectedServiceEntry) => {
    const exists = currentSelected.some((item) => item.serviceId === entry.serviceId)
    if (exists) {
      updateSelected(currentSelected.filter((item) => item.serviceId !== entry.serviceId))
    } else {
      updateSelected([...currentSelected, entry])
    }
  }

  const handleVariantChange = (serviceId: string, variantId: string) => {
    setVariantMap((prev) => ({ ...prev, [serviceId]: variantId }))
    const service = services.find((item) => item.id === serviceId)
    const variant = service?.variants?.find((item) => item.id === variantId)
    if (service && variant && currentSelected.some((item) => item.serviceId === serviceId)) {
      updateSelected(
        currentSelected.map((item) =>
          item.serviceId === serviceId
            ? {
                ...item,
                variantId: variant.id,
                variantLabel: variant.label,
                durationMinutes: variant.durationMinutes,
                price: variant.price,
              }
            : item,
        ),
      )
    }
  }

  return (
    <Region aria-label="Service catalog" className={cn('w-full', className)}>
      <Stack space={6}>
        <Box className="sticky top-0 z-20 rounded-am-lg border border-am-border bg-am-surface/95 p-4 shadow-am-sm backdrop-blur">
          <Stack space={3}>
            <Grid columns={{ mobile: 1, desktop: 3 }} space={3}>
              <Box className="md:col-span-2">
                <Input
                  label="Search services"
                  hideLabel
                  placeholder="Search services (e.g., haircut, facial, laser)..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  prefix={<Search aria-hidden="true" className="size-4 text-am-muted" />}
                />
              </Box>
              <Select
                label="Filter by duration"
                options={DURATION_FILTER_OPTIONS}
                value={durationFilter}
                onValueChange={(value) => setDurationFilter(value ?? 'all')}
              />
            </Grid>

            <Inline space={2} wrap role="group" aria-label="Service categories">
              {availableCategories.map((cat) => {
                const active = category === cat
                return (
                  <Button
                    key={cat}
                    size="sm"
                    variant={active ? 'primary' : 'secondary'}
                    aria-pressed={active}
                    onClick={() => setCategory(cat)}
                  >
                    {cat}
                  </Button>
                )
              })}
            </Inline>
          </Stack>
        </Box>

        <Grid columns={{ mobile: 1, desktop: 3 }} space={6} className="items-start">
          <Box className="lg:col-span-2">
            {filteredServices.length > 0 ? (
              <Grid columns={{ mobile: 1, tablet: 2 }} space={4}>
                {filteredServices.map((service) => {
                  const isSelected = currentSelected.some((item) => item.serviceId === service.id)
                  return (
                    <ServiceCard
                      key={service.id}
                      service={service}
                      selectedVariantId={variantMap[service.id]}
                      isSelected={isSelected}
                      onSelectVariant={(variantId) => handleVariantChange(service.id, variantId)}
                      onToggleSelect={handleToggleService}
                      formatPrice={formatPrice}
                    />
                  )
                })}
              </Grid>
            ) : (
              <EmptyState
                title="No services found"
                description="Try adjusting your search keywords, category, or duration filter."
                icon={<Sparkles aria-hidden="true" className="size-8" />}
                action={
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setSearch('')
                      setCategory('All')
                      setDurationFilter('all')
                    }}
                  >
                    Reset filters
                  </Button>
                }
              />
            )}
          </Box>

          <Stack space={4} className="lg:sticky lg:top-36">
            <Card variant="elevated">
              <Card.Content className="p-5">
                <Stack space={4}>
                  <Inline space={2} align="center" className="w-full justify-between">
                    <Heading level={2} className="text-lg font-semibold text-am-foreground">
                      Combo Summary
                    </Heading>
                    <Badge tone="primary">{currentSelected.length} selected</Badge>
                  </Inline>

                  {currentSelected.length > 0 ? (
                    <List className="space-y-2.5">
                      {currentSelected.map((item) => (
                        <ListItem
                          key={item.serviceId}
                          className="flex items-start justify-between gap-2 rounded-am-md bg-am-surface-muted p-2.5 text-sm"
                        >
                          <Stack space={0.5} className="min-w-0">
                            <Span className="font-medium text-am-foreground">{item.name}</Span>
                            <Span className="text-xs text-am-muted">
                              {item.variantLabel ? `${item.variantLabel} • ` : ''}
                              {formatServiceDuration(item.durationMinutes)}
                            </Span>
                          </Stack>
                          <Inline space={2} align="center" className="shrink-0">
                            <Span className="font-semibold text-am-foreground">
                              {formatPrice(item.price)}
                            </Span>
                            <Button
                              size="sm"
                              variant="tertiary"
                              aria-label={`Remove ${item.name}`}
                              onClick={() =>
                                updateSelected(
                                  currentSelected.filter((s) => s.serviceId !== item.serviceId),
                                )
                              }
                            >
                              <Trash2 aria-hidden="true" className="size-4 text-am-danger" />
                            </Button>
                          </Inline>
                        </ListItem>
                      ))}
                    </List>
                  ) : (
                    <Text variant="body-small" color="muted">
                      Select one or more services to calculate total duration and combo price.
                    </Text>
                  )}

                  <Divider />

                  <Stack space={2}>
                    <Box className="flex items-center justify-between text-sm">
                      <Span className="text-am-muted">Total duration</Span>
                      <Span className="font-semibold text-am-foreground">
                        {formatServiceDuration(totalDuration)}
                      </Span>
                    </Box>
                    <Box className="flex items-center justify-between text-base">
                      <Span className="font-medium text-am-foreground">Estimated total</Span>
                      <Span className="text-lg font-bold text-am-primary">
                        {formatPrice(totalPrice)}
                      </Span>
                    </Box>
                  </Stack>

                  <Button
                    size="md"
                    variant="primary"
                    className="w-full"
                    disabled={currentSelected.length === 0}
                    onClick={() => onContinue?.(currentSelected)}
                  >
                    Choose Professional
                  </Button>
                </Stack>
              </Card.Content>
            </Card>

            {packages.length > 0 ? (
              <Card variant="outlined">
                <Card.Content className="p-5">
                  <Stack space={3}>
                    <Inline space={2} align="center">
                      <Package aria-hidden="true" className="size-4 text-am-primary" />
                      <Heading level={3} className="text-sm font-semibold text-am-foreground">
                        Active Session Packages
                      </Heading>
                    </Inline>
                    <Stack space={3}>
                      {packages.map((pkg) => (
                        <Stack key={pkg.id} space={1.5}>
                          <Box className="flex items-center justify-between gap-2 text-xs">
                            <Span className="font-medium text-am-foreground">{pkg.name}</Span>
                            <Span className="text-am-muted">
                              {pkg.usedSessions}/{pkg.totalSessions} sessions
                            </Span>
                          </Box>
                          <Progress
                            label={`${pkg.name} session progress`}
                            value={pkg.usedSessions}
                            max={pkg.totalSessions}
                            showValue
                          />
                          {pkg.expiresLabel ? (
                            <Text variant="caption" color="muted">
                              {pkg.expiresLabel}
                            </Text>
                          ) : null}
                        </Stack>
                      ))}
                    </Stack>
                  </Stack>
                </Card.Content>
              </Card>
            ) : null}
          </Stack>
        </Grid>
      </Stack>
    </Region>
  )
}
