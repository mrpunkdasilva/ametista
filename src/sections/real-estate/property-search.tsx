import { useMemo, useState } from 'react'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card } from '../../components/card/card'
import { Checkbox } from '../../components/checkbox/checkbox'
import { EmptyState } from '../../components/empty-state/empty-state'
import {
  BankIcon,
  BedDoubleIcon,
  BuildingIcon,
  CarIcon,
  FilterIcon,
  HomeIcon,
  MapPinIcon,
  MeasureTapeIcon,
  PawPrintIcon,
  PropertyKeyIcon,
} from '../../components/icon'
import { Input } from '../../components/input/input'
import { Select, type SelectOption } from '../../components/select/select'
import { cn } from '../../lib/cn'
import { Article, Box, Grid, Heading, Inline, Region, Span, Stack, Text } from '../../primitives'

export type PropertyPurpose = 'buy' | 'rent' | 'launch'

export type PropertyType = 'apartment' | 'house' | 'studio' | 'penthouse' | 'commercial'

export interface PropertyMapCoordinates {
  /** Horizontal position in percentage (0-100) on the synchronized map canvas. */
  x: number
  /** Vertical position in percentage (0-100) on the synchronized map canvas. */
  y: number
}

export interface PropertyListing {
  id: string
  title: string
  purpose: PropertyPurpose
  propertyType: PropertyType
  neighborhood: string
  city: string
  price: number
  condoFee: number
  iptuMonthly: number
  areaSqm: number
  bedrooms: number
  bathrooms: number
  parkingSpaces: number
  petFriendly: boolean
  financingEligible: boolean
  highlightBadge?: string
  coordinates: PropertyMapCoordinates
  brokerName?: string
}

export interface PropertyFilterState {
  purpose: 'all' | PropertyPurpose
  query: string
  maxPrice: string
  minBedrooms: string
  minParking: string
  minAreaSqm: string
  petFriendlyOnly: boolean
  financingOnly: boolean
}

export interface PropertySearchProps {
  properties: readonly PropertyListing[]
  selectedPropertyId?: string | null
  onSelectProperty?: (property: PropertyListing) => void
  onFiltersChange?: (filters: PropertyFilterState) => void
  defaultPurpose?: 'all' | PropertyPurpose
  className?: string
}

export interface MapSplitViewProps extends PropertySearchProps {
  title?: string
  subtitle?: string
}

const PURPOSE_FILTERS: ReadonlyArray<{ value: 'all' | PropertyPurpose; label: string }> = [
  { value: 'all', label: 'Todos' },
  { value: 'buy', label: 'Comprar' },
  { value: 'rent', label: 'Alugar' },
  { value: 'launch', label: 'Lançamento' },
]

const BEDROOM_OPTIONS: readonly SelectOption[] = [
  { value: '0', label: 'Qualquer' },
  { value: '1', label: '1+ quarto' },
  { value: '2', label: '2+ quartos' },
  { value: '3', label: '3+ quartos' },
  { value: '4', label: '4+ quartos' },
]

const PARKING_OPTIONS: readonly SelectOption[] = [
  { value: '0', label: 'Qualquer' },
  { value: '1', label: '1+ vaga' },
  { value: '2', label: '2+ vagas' },
  { value: '3', label: '3+ vagas' },
]

const PURPOSE_BADGE_MAP: Record<
  PropertyPurpose,
  { label: string; tone: 'primary' | 'success' | 'warning' }
> = {
  buy: { label: 'Compra', tone: 'primary' },
  rent: { label: 'Aluguel', tone: 'success' },
  launch: { label: 'Lançamento', tone: 'warning' },
}

const PROPERTY_TYPE_LABELS: Record<PropertyType, string> = {
  apartment: 'Apartamento',
  house: 'Casa',
  studio: 'Studio',
  penthouse: 'Cobertura',
  commercial: 'Comercial',
}

function formatBrl(amount: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  }).format(amount)
}

function filterProperties(
  properties: readonly PropertyListing[],
  filters: PropertyFilterState,
): PropertyListing[] {
  const normalizedQuery = filters.query.trim().toLowerCase()
  const maxPriceValue = Number(filters.maxPrice)
  const minBedroomsValue = Number(filters.minBedrooms) || 0
  const minParkingValue = Number(filters.minParking) || 0
  const minAreaValue = Number(filters.minAreaSqm) || 0

  return properties.filter((item) => {
    if (filters.purpose !== 'all' && item.purpose !== filters.purpose) return false
    if (filters.petFriendlyOnly && !item.petFriendly) return false
    if (filters.financingOnly && !item.financingEligible) return false
    if (item.bedrooms < minBedroomsValue) return false
    if (item.parkingSpaces < minParkingValue) return false
    if (item.areaSqm < minAreaValue) return false

    if (filters.maxPrice.trim() !== '' && Number.isFinite(maxPriceValue) && maxPriceValue > 0) {
      const effectivePrice =
        item.purpose === 'rent' ? item.price + item.condoFee + item.iptuMonthly : item.price
      if (effectivePrice > maxPriceValue) return false
    }

    if (normalizedQuery) {
      const haystack = [
        item.title,
        item.neighborhood,
        item.city,
        PROPERTY_TYPE_LABELS[item.propertyType],
      ]
        .join(' ')
        .toLowerCase()
      if (!haystack.includes(normalizedQuery)) return false
    }

    return true
  })
}

/**
 * Searchable and filterable real-estate property catalog supporting Buy, Rent, and Launch listings
 * with transparent Condo + IPTU breakdown and financing / pet-friendly filters.
 */
export function PropertySearch({
  properties,
  selectedPropertyId,
  onSelectProperty,
  onFiltersChange,
  defaultPurpose = 'all',
  className,
}: PropertySearchProps) {
  const [internalSelectedId, setInternalSelectedId] = useState<string | null>(null)
  const [filters, setFilters] = useState<PropertyFilterState>({
    purpose: defaultPurpose,
    query: '',
    maxPrice: '',
    minBedrooms: '0',
    minParking: '0',
    minAreaSqm: '',
    petFriendlyOnly: false,
    financingOnly: false,
  })

  const activeSelectedId =
    selectedPropertyId !== undefined ? selectedPropertyId : internalSelectedId

  const updateFilters = (patch: Partial<PropertyFilterState>) => {
    const next = { ...filters, ...patch }
    setFilters(next)
    onFiltersChange?.(next)
  }

  const resetFilters = () => {
    const cleared: PropertyFilterState = {
      purpose: 'all',
      query: '',
      maxPrice: '',
      minBedrooms: '0',
      minParking: '0',
      minAreaSqm: '',
      petFriendlyOnly: false,
      financingOnly: false,
    }
    setFilters(cleared)
    onFiltersChange?.(cleared)
  }

  const filtered = useMemo(() => filterProperties(properties, filters), [properties, filters])

  const handleSelect = (property: PropertyListing) => {
    setInternalSelectedId(property.id)
    onSelectProperty?.(property)
  }

  return (
    <Region aria-label="Busca avançada de imóveis" className={cn('w-full', className)}>
      <Stack space={5}>
        <Card className="p-5">
          <Stack space={4}>
            <Inline align="center" wrap className="justify-between gap-3">
              <Inline space={2} align="center">
                <PropertyKeyIcon className="size-5 text-am-primary" />
                <Heading level={2} className="text-lg font-semibold text-am-foreground">
                  Encontre seu imóvel
                </Heading>
              </Inline>

              <Inline space={2} wrap role="group" aria-label="Finalidade do imóvel">
                {PURPOSE_FILTERS.map((option) => {
                  const isActive = filters.purpose === option.value
                  return (
                    <Button
                      key={option.value}
                      size="sm"
                      variant={isActive ? 'primary' : 'secondary'}
                      aria-pressed={isActive}
                      onClick={() => updateFilters({ purpose: option.value })}
                    >
                      {option.label}
                    </Button>
                  )
                })}
              </Inline>
            </Inline>

            <Grid columns={{ mobile: 1, tablet: 2, desktop: 4 }} space={3}>
              <Input
                label="Bairro, cidade ou título"
                placeholder="Ex.: Pinheiros, Jardins..."
                value={filters.query}
                onChange={(e) => updateFilters({ query: e.target.value })}
              />

              <Input
                label={
                  filters.purpose === 'rent'
                    ? 'Teto mensal (Aluguel+Cond+IPTU)'
                    : 'Valor máximo (R$)'
                }
                type="number"
                min={0}
                placeholder={filters.purpose === 'rent' ? 'Ex.: 5500' : 'Ex.: 950000'}
                value={filters.maxPrice}
                onChange={(e) => updateFilters({ maxPrice: e.target.value })}
              />

              <Select
                label="Quartos"
                options={BEDROOM_OPTIONS}
                value={filters.minBedrooms}
                onValueChange={(value) => updateFilters({ minBedrooms: value ?? '0' })}
              />

              <Select
                label="Vagas"
                options={PARKING_OPTIONS}
                value={filters.minParking}
                onValueChange={(value) => updateFilters({ minParking: value ?? '0' })}
              />

              <Input
                label="Área mínima (m²)"
                type="number"
                min={0}
                placeholder="Ex.: 65"
                value={filters.minAreaSqm}
                onChange={(e) => updateFilters({ minAreaSqm: e.target.value })}
              />
            </Grid>

            <Inline align="center" wrap className="justify-between gap-3 pt-1">
              <Inline space={4} wrap>
                <Checkbox
                  label="Pet-friendly"
                  checked={filters.petFriendlyOnly}
                  onChange={(e) => updateFilters({ petFriendlyOnly: e.target.checked })}
                />
                <Checkbox
                  label="Aceita financiamento"
                  checked={filters.financingOnly}
                  onChange={(e) => updateFilters({ financingOnly: e.target.checked })}
                />
              </Inline>

              <Inline space={3} align="center">
                <Text className="text-xs text-am-muted">
                  {filtered.length}{' '}
                  {filtered.length === 1 ? 'imóvel encontrado' : 'imóveis encontrados'}
                </Text>
                <Button size="sm" variant="tertiary" onClick={resetFilters}>
                  <FilterIcon className="size-3.5" />
                  Limpar filtros
                </Button>
              </Inline>
            </Inline>
          </Stack>
        </Card>

        {filtered.length === 0 ? (
          <EmptyState
            title="Nenhum imóvel encontrado"
            description="Ajuste a faixa de preço, metragem ou filtros de finalidade para ver novas opções."
            action={
              <Button variant="secondary" size="sm" onClick={resetFilters}>
                Redefinir filtros
              </Button>
            }
          />
        ) : (
          <Grid columns={{ mobile: 1, tablet: 2, desktop: 3 }} space={4}>
            {filtered.map((property) => (
              <PropertyListingCard
                key={property.id}
                property={property}
                isSelected={activeSelectedId === property.id}
                onSelect={() => handleSelect(property)}
              />
            ))}
          </Grid>
        )}
      </Stack>
    </Region>
  )
}

interface PropertyListingCardProps {
  property: PropertyListing
  isSelected: boolean
  onSelect: () => void
}

function PropertyListingCard({ property, isSelected, onSelect }: PropertyListingCardProps) {
  const purposeMeta = PURPOSE_BADGE_MAP[property.purpose]
  const totalMonthly =
    property.purpose === 'rent'
      ? property.price + property.condoFee + property.iptuMonthly
      : property.condoFee + property.iptuMonthly

  return (
    <Article
      aria-label={property.title}
      className={cn(
        'rounded-am-lg transition-shadow',
        isSelected && 'ring-2 ring-am-primary ring-offset-2',
      )}
    >
      <Card className="flex h-full flex-col justify-between p-5">
        <Stack space={3}>
          <Inline align="start" wrap className="justify-between gap-2">
            <Inline space={1.5} wrap>
              <Badge tone={purposeMeta.tone}>{purposeMeta.label}</Badge>
              <Badge tone="neutral">{PROPERTY_TYPE_LABELS[property.propertyType]}</Badge>
            </Inline>
            {property.highlightBadge ? (
              <Badge tone="primary">{property.highlightBadge}</Badge>
            ) : null}
          </Inline>

          <Stack space={1}>
            <Heading level={3} className="text-base font-semibold text-am-foreground">
              {property.title}
            </Heading>
            <Inline space={1.5} align="center" className="text-xs text-am-muted">
              <MapPinIcon className="size-3.5 shrink-0" />
              <Span>
                {property.neighborhood}, {property.city}
              </Span>
            </Inline>
          </Stack>

          <Box className="rounded-am-md bg-am-surface-muted p-3">
            <Stack space={1}>
              <Text className="text-lg font-bold text-am-foreground">
                {formatBrl(property.price)}
                {property.purpose === 'rent' ? (
                  <Span className="text-xs font-normal text-am-muted"> /mês</Span>
                ) : null}
              </Text>
              <Text className="text-xs text-am-muted">
                Cond. {formatBrl(property.condoFee)} + IPTU {formatBrl(property.iptuMonthly)}
              </Text>
              <Text className="text-xs font-medium text-am-primary">
                {property.purpose === 'rent'
                  ? `Total mensal: ${formatBrl(totalMonthly)}`
                  : `Encargos mensais: ${formatBrl(totalMonthly)}`}
              </Text>
            </Stack>
          </Box>

          <Inline space={3} wrap className="text-xs text-am-muted">
            <Inline space={1} align="center">
              <MeasureTapeIcon className="size-3.5" />
              <Span>{property.areaSqm} m²</Span>
            </Inline>
            <Inline space={1} align="center">
              <BedDoubleIcon className="size-3.5" />
              <Span>{property.bedrooms} qts</Span>
            </Inline>
            <Inline space={1} align="center">
              <CarIcon className="size-3.5" />
              <Span>{property.parkingSpaces} vagas</Span>
            </Inline>
          </Inline>

          <Inline space={2} wrap>
            {property.petFriendly ? (
              <Badge tone="success">
                <PawPrintIcon className="size-3" />
                Pet-friendly
              </Badge>
            ) : null}
            {property.financingEligible ? (
              <Badge tone="neutral">
                <BankIcon className="size-3" />
                Aceita financiamento
              </Badge>
            ) : null}
          </Inline>
        </Stack>

        <Box className="pt-4">
          <Button
            className="w-full"
            variant={isSelected ? 'primary' : 'secondary'}
            size="sm"
            aria-pressed={isSelected}
            onClick={onSelect}
          >
            {isSelected ? 'Imóvel selecionado' : 'Ver detalhes do imóvel'}
          </Button>
        </Box>
      </Card>
    </Article>
  )
}

/**
 * Synchronized split-screen property search pairing filterable listing cards
 * with an interactive map pin canvas.
 */
export function MapSplitView({
  properties,
  selectedPropertyId,
  onSelectProperty,
  onFiltersChange,
  defaultPurpose = 'all',
  title = 'Busca no mapa e lista sincronizada',
  subtitle = 'Filtre por finalidade, encargos mensais e selecione um pino no mapa para inspecionar o imóvel.',
  className,
}: MapSplitViewProps) {
  const [internalSelectedId, setInternalSelectedId] = useState<string | null>(
    properties[0]?.id ?? null,
  )
  const [filters, setFilters] = useState<PropertyFilterState>({
    purpose: defaultPurpose,
    query: '',
    maxPrice: '',
    minBedrooms: '0',
    minParking: '0',
    minAreaSqm: '',
    petFriendlyOnly: false,
    financingOnly: false,
  })

  const filtered = useMemo(() => filterProperties(properties, filters), [properties, filters])

  const activeSelectedId =
    selectedPropertyId !== undefined ? selectedPropertyId : internalSelectedId
  const selectedProperty =
    filtered.find((item) => item.id === activeSelectedId) ?? filtered[0] ?? null

  const updateFilters = (patch: Partial<PropertyFilterState>) => {
    const next = { ...filters, ...patch }
    setFilters(next)
    onFiltersChange?.(next)
  }

  const handleSelect = (property: PropertyListing) => {
    setInternalSelectedId(property.id)
    onSelectProperty?.(property)
  }

  return (
    <Region aria-label={title} className={cn('w-full', className)}>
      <Stack space={5}>
        <Stack space={1}>
          <Inline space={2} align="center">
            <BuildingIcon className="size-5 text-am-primary" />
            <Heading level={2} className="text-xl font-semibold text-am-foreground">
              {title}
            </Heading>
          </Inline>
          <Text className="text-sm text-am-muted">{subtitle}</Text>
        </Stack>

        <Card className="p-4">
          <Stack space={3}>
            <Inline align="center" wrap className="justify-between gap-3">
              <Inline space={2} wrap role="group" aria-label="Finalidade no mapa">
                {PURPOSE_FILTERS.map((option) => {
                  const isActive = filters.purpose === option.value
                  return (
                    <Button
                      key={option.value}
                      size="sm"
                      variant={isActive ? 'primary' : 'secondary'}
                      aria-pressed={isActive}
                      onClick={() => updateFilters({ purpose: option.value })}
                    >
                      {option.label}
                    </Button>
                  )
                })}
              </Inline>

              <Inline space={3} wrap>
                <Checkbox
                  label="Pet-friendly"
                  checked={filters.petFriendlyOnly}
                  onChange={(e) => updateFilters({ petFriendlyOnly: e.target.checked })}
                />
                <Checkbox
                  label="Aceita financiamento"
                  checked={filters.financingOnly}
                  onChange={(e) => updateFilters({ financingOnly: e.target.checked })}
                />
              </Inline>
            </Inline>

            <Grid columns={{ mobile: 1, tablet: 2, desktop: 4 }} space={3}>
              <Input
                label="Localização"
                placeholder="Bairro ou cidade"
                value={filters.query}
                onChange={(e) => updateFilters({ query: e.target.value })}
              />
              <Select
                label="Quartos"
                options={BEDROOM_OPTIONS}
                value={filters.minBedrooms}
                onValueChange={(value) => updateFilters({ minBedrooms: value ?? '0' })}
              />
              <Select
                label="Vagas"
                options={PARKING_OPTIONS}
                value={filters.minParking}
                onValueChange={(value) => updateFilters({ minParking: value ?? '0' })}
              />
              <Input
                label="Área mín. (m²)"
                type="number"
                min={0}
                placeholder="Ex.: 50"
                value={filters.minAreaSqm}
                onChange={(e) => updateFilters({ minAreaSqm: e.target.value })}
              />
            </Grid>
          </Stack>
        </Card>

        {filtered.length === 0 ? (
          <EmptyState
            title="Nenhum imóvel na área do mapa"
            description="Tente ampliar os critérios de busca para visualizar imóveis disponíveis."
          />
        ) : (
          <Grid columns={{ mobile: 1, desktop: 2 }} space={5} className="items-start">
            <Stack space={3} className="max-h-[34rem] overflow-y-auto pr-1">
              {filtered.map((property) => (
                <PropertyListingCard
                  key={property.id}
                  property={property}
                  isSelected={selectedProperty?.id === property.id}
                  onSelect={() => handleSelect(property)}
                />
              ))}
            </Stack>

            <Region aria-label="Mapa sincronizado de imóveis">
              <Card className="overflow-hidden p-4">
                <Stack space={4}>
                  <Inline align="center" className="justify-between">
                    <Inline space={2} align="center">
                      <HomeIcon className="size-4 text-am-primary" />
                      <Text className="text-sm font-semibold text-am-foreground">
                        Mapa da região ({filtered.length})
                      </Text>
                    </Inline>
                    <Text className="text-xs text-am-muted">
                      Clique em um pino para sincronizar
                    </Text>
                  </Inline>

                  <Box className="relative h-72 w-full overflow-hidden rounded-am-lg border border-am-border bg-am-surface-muted">
                    {filtered.map((property) => {
                      const isActive = selectedProperty?.id === property.id
                      return (
                        <Box
                          key={property.id}
                          style={{
                            left: `${Math.min(88, Math.max(12, property.coordinates.x))}%`,
                            top: `${Math.min(85, Math.max(15, property.coordinates.y))}%`,
                          }}
                          className="absolute -translate-x-1/2 -translate-y-1/2"
                        >
                          <Button
                            size="sm"
                            variant={isActive ? 'primary' : 'secondary'}
                            aria-pressed={isActive}
                            aria-label={`${property.title} — ${formatBrl(property.price)}`}
                            onClick={() => handleSelect(property)}
                            className="shadow-am-sm whitespace-nowrap"
                          >
                            <MapPinIcon className="size-3.5" />
                            {formatBrl(property.price)}
                          </Button>
                        </Box>
                      )
                    })}
                  </Box>

                  {selectedProperty ? (
                    <Box className="rounded-am-md border border-am-border bg-am-surface p-3.5">
                      <Stack space={1.5}>
                        <Inline align="center" wrap className="justify-between gap-2">
                          <Heading level={3} className="text-sm font-semibold text-am-foreground">
                            {selectedProperty.title}
                          </Heading>
                          <Badge tone={PURPOSE_BADGE_MAP[selectedProperty.purpose].tone}>
                            {PURPOSE_BADGE_MAP[selectedProperty.purpose].label}
                          </Badge>
                        </Inline>
                        <Text className="text-xs text-am-muted">
                          {selectedProperty.neighborhood}, {selectedProperty.city} •{' '}
                          {selectedProperty.areaSqm} m² • {selectedProperty.bedrooms} quartos •{' '}
                          {selectedProperty.parkingSpaces} vagas
                        </Text>
                        <Text className="text-xs font-medium text-am-primary">
                          {formatBrl(selectedProperty.price)} + Cond.{' '}
                          {formatBrl(selectedProperty.condoFee)} + IPTU{' '}
                          {formatBrl(selectedProperty.iptuMonthly)}
                        </Text>
                      </Stack>
                    </Box>
                  ) : null}
                </Stack>
              </Card>
            </Region>
          </Grid>
        )}
      </Stack>
    </Region>
  )
}
