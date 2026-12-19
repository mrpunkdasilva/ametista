import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card } from '../../components/card/card'
import { MediaGallery, type MediaGalleryImage } from '../../components/carousel/media-gallery'
import {
  BankIcon,
  BedDoubleIcon,
  CalendarIcon,
  CalculatorIcon,
  CarIcon,
  CheckCircleIcon,
  ExternalLinkIcon,
  ImageIcon,
  LayersIcon,
  MapPinIcon,
  MeasureTapeIcon,
  PawPrintIcon,
  ShieldCheckIcon,
  VideoIcon,
  WhatsAppIcon,
} from '../../components/icon'
import { Tabs, type TabItem } from '../../components/tabs/tabs'
import { cn } from '../../lib/cn'
import {
  Article,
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
import { KeyValueList, type KeyValueItem } from '../data/key-value-list'
import type { PropertyPurpose } from './property-search'

export type NearbyPoiCategory = 'metro' | 'school' | 'market' | 'park' | 'hospital'

export interface NearbyPoi {
  id: string
  name: string
  category: NearbyPoiCategory
  distanceLabel: string
  walkingMinutes?: number
}

export interface PropertyCostBreakdown {
  baseAmount: number
  baseLabel: string
  condoFee: number
  iptuMonthly: number
  fireInsurance: number
  otherFees?: number
}

export interface PropertyBrokerInfo {
  name: string
  creci: string
  phone?: string
}

export interface PropertyDetailData {
  id: string
  title: string
  purpose: PropertyPurpose
  address: string
  neighborhood: string
  city: string
  areaSqm: number
  bedrooms: number
  suites?: number
  bathrooms: number
  parkingSpaces: number
  floor?: string
  petFriendly: boolean
  financingEligible: boolean
  description: string
  features: readonly string[]
  galleryImages: readonly MediaGalleryImage[]
  floorPlanImages: readonly MediaGalleryImage[]
  virtualTourUrl?: string
  virtualTourSummary?: string
  costs: PropertyCostBreakdown
  nearbyPois: readonly NearbyPoi[]
  broker?: PropertyBrokerInfo
}

export interface PropertyDetailPageProps {
  property: PropertyDetailData
  onScheduleVisit?: (property: PropertyDetailData) => void
  onSimulateMortgage?: (property: PropertyDetailData) => void
  onOpenVirtualTour?: (property: PropertyDetailData) => void
  onContactBroker?: (property: PropertyDetailData) => void
  className?: string
}

const PURPOSE_BADGE_MAP: Record<
  PropertyPurpose,
  { label: string; tone: 'primary' | 'success' | 'warning' }
> = {
  buy: { label: 'À venda', tone: 'primary' },
  rent: { label: 'Para alugar', tone: 'success' },
  launch: { label: 'Lançamento', tone: 'warning' },
}

const POI_CATEGORY_META: Record<
  NearbyPoiCategory,
  { label: string; tone: 'primary' | 'success' | 'warning' | 'neutral' }
> = {
  metro: { label: 'Metrô / Trem', tone: 'primary' },
  school: { label: 'Escola', tone: 'neutral' },
  market: { label: 'Mercado', tone: 'success' },
  park: { label: 'Parque', tone: 'success' },
  hospital: { label: 'Hospital', tone: 'warning' },
}

function formatBrl(amount: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amount)
}

/**
 * Complete real-estate property detail page with MediaGallery, Floor Plan / Virtual Tour tabs,
 * transparent monthly cost breakdown (KeyValueList), and nearby points of interest.
 */
export function PropertyDetailPage({
  property,
  onScheduleVisit,
  onSimulateMortgage,
  onOpenVirtualTour,
  onContactBroker,
  className,
}: PropertyDetailPageProps) {
  const purposeMeta = PURPOSE_BADGE_MAP[property.purpose]
  const totalMonthly =
    property.costs.baseAmount +
    property.costs.condoFee +
    property.costs.iptuMonthly +
    property.costs.fireInsurance +
    (property.costs.otherFees ?? 0)

  const costItems: KeyValueItem[] = [
    { label: property.costs.baseLabel, value: formatBrl(property.costs.baseAmount) },
    { label: 'Condomínio', value: formatBrl(property.costs.condoFee) },
    { label: 'IPTU (mensal)', value: formatBrl(property.costs.iptuMonthly) },
    { label: 'Seguro incêndio', value: formatBrl(property.costs.fireInsurance) },
    ...(property.costs.otherFees
      ? [{ label: 'Outras taxas', value: formatBrl(property.costs.otherFees) }]
      : []),
    {
      label: 'Custo mensal total transparente',
      value: (
        <Span className="text-base font-bold text-am-primary">
          {formatBrl(totalMonthly)}
        </Span>
      ),
    },
  ]

  const mediaTabs: TabItem[] = [
    {
      value: 'photos',
      label: (
        <Inline space={1.5} align="center">
          <ImageIcon className="size-4" />
          <Span>Fotos ({property.galleryImages.length})</Span>
        </Inline>
      ),
      content: (
        <Box className="pt-3">
          <MediaGallery
            images={property.galleryImages}
            ariaLabel={`Galeria de fotos de ${property.title}`}
            aspectRatio="16/9"
          />
        </Box>
      ),
    },
    {
      value: 'floor-plan',
      label: (
        <Inline space={1.5} align="center">
          <LayersIcon className="size-4" />
          <Span>Planta Baixa ({property.floorPlanImages.length})</Span>
        </Inline>
      ),
      content: (
        <Stack space={3} className="pt-3">
          <Text className="text-sm text-am-muted">
            Planta técnica com distribuição de ambientes ({property.areaSqm} m² privativos).
          </Text>
          <MediaGallery
            images={property.floorPlanImages}
            ariaLabel={`Planta baixa de ${property.title}`}
            aspectRatio="16/9"
          />
        </Stack>
      ),
    },
    {
      value: 'virtual-tour',
      label: (
        <Inline space={1.5} align="center">
          <VideoIcon className="size-4" />
          <Span>Tour Virtual 360°</Span>
        </Inline>
      ),
      content: (
        <Box className="pt-3">
          <Card className="p-6">
            <Stack space={3} align="start">
              <Inline space={2} align="center">
                <VideoIcon className="size-5 text-am-primary" />
                <Heading level={3} className="text-base font-semibold text-am-foreground">
                  Visita interativa em 360°
                </Heading>
              </Inline>
              <Text className="text-sm text-am-muted">
                {property.virtualTourSummary ??
                  'Explore todos os cômodos, incidência solar e acabamentos sem sair de casa.'}
              </Text>
              <Button
                variant="primary"
                size="sm"
                onClick={() => onOpenVirtualTour?.(property)}
              >
                <ExternalLinkIcon className="size-4" />
                Abrir tour virtual 360°
              </Button>
            </Stack>
          </Card>
        </Box>
      ),
    },
  ]

  return (
    <Region aria-label={`Detalhes do imóvel ${property.title}`} className={cn('w-full', className)}>
      <Article aria-label={property.title}>
        <Stack space={6}>
          <Stack space={3}>
            <Inline align="start" wrap className="justify-between gap-3">
              <Stack space={1.5}>
                <Inline space={2} wrap>
                  <Badge tone={purposeMeta.tone}>{purposeMeta.label}</Badge>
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
                <Heading level={1} className="text-2xl font-bold text-am-foreground">
                  {property.title}
                </Heading>
                <Inline space={1.5} align="center" className="text-sm text-am-muted">
                  <MapPinIcon className="size-4 shrink-0 text-am-primary" />
                  <Span>
                    {property.address} — {property.neighborhood}, {property.city}
                  </Span>
                </Inline>
              </Stack>

              <Inline space={2} wrap>
                {onScheduleVisit ? (
                  <Button variant="primary" onClick={() => onScheduleVisit(property)}>
                    <CalendarIcon className="size-4" />
                    Agendar visita
                  </Button>
                ) : null}
                {onSimulateMortgage && property.financingEligible ? (
                  <Button variant="secondary" onClick={() => onSimulateMortgage(property)}>
                    <CalculatorIcon className="size-4" />
                    Simular financiamento
                  </Button>
                ) : null}
              </Inline>
            </Inline>

            <Inline space={4} wrap className="rounded-am-lg border border-am-border bg-am-surface p-4">
              <Inline space={1.5} align="center">
                <MeasureTapeIcon className="size-4 text-am-primary" />
                <Span className="text-sm font-medium text-am-foreground">
                  {property.areaSqm} m²
                </Span>
              </Inline>
              <Inline space={1.5} align="center">
                <BedDoubleIcon className="size-4 text-am-primary" />
                <Span className="text-sm font-medium text-am-foreground">
                  {property.bedrooms} quartos{property.suites ? ` (${property.suites} suítes)` : ''}
                </Span>
              </Inline>
              <Inline space={1.5} align="center">
                <ShieldCheckIcon className="size-4 text-am-primary" />
                <Span className="text-sm font-medium text-am-foreground">
                  {property.bathrooms} banheiros
                </Span>
              </Inline>
              <Inline space={1.5} align="center">
                <CarIcon className="size-4 text-am-primary" />
                <Span className="text-sm font-medium text-am-foreground">
                  {property.parkingSpaces} vagas
                </Span>
              </Inline>
              {property.floor ? (
                <Span className="text-sm text-am-muted">Andar: {property.floor}</Span>
              ) : null}
            </Inline>
          </Stack>

          <Tabs label="Mídia do imóvel" items={mediaTabs} defaultValue="photos" />

          <Grid columns={{ mobile: 1, desktop: 3 }} space={5} className="items-start">
            <Stack space={5} className="lg:col-span-2">
              <Card className="p-5">
                <Stack space={3}>
                  <Heading level={2} className="text-lg font-semibold text-am-foreground">
                    Sobre o imóvel
                  </Heading>
                  <Text className="text-sm leading-relaxed text-am-muted">
                    {property.description}
                  </Text>
                  {property.features.length > 0 ? (
                    <List className="grid grid-cols-1 gap-2 pt-2 sm:grid-cols-2">
                      {property.features.map((feature) => (
                        <ListItem key={feature} className="flex items-center gap-2 text-sm text-am-foreground">
                          <CheckCircleIcon className="size-4 shrink-0 text-am-success" />
                          <Span>{feature}</Span>
                        </ListItem>
                      ))}
                    </List>
                  ) : null}
                </Stack>
              </Card>

              <Card className="p-5">
                <Stack space={3}>
                  <Heading level={2} className="text-lg font-semibold text-am-foreground">
                    Pontos de proximidade
                  </Heading>
                  <List className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {property.nearbyPois.map((poi) => {
                      const poiMeta = POI_CATEGORY_META[poi.category]
                      return (
                        <ListItem
                          key={poi.id}
                          className="flex items-center justify-between gap-2 rounded-am-md border border-am-border p-3"
                        >
                          <Stack space={1}>
                            <Text className="text-sm font-medium text-am-foreground">
                              {poi.name}
                            </Text>
                            <Badge tone={poiMeta.tone}>{poiMeta.label}</Badge>
                          </Stack>
                          <Stack space={0.5} align="end">
                            <Text className="text-xs font-semibold text-am-foreground">
                              {poi.distanceLabel}
                            </Text>
                            {poi.walkingMinutes !== undefined ? (
                              <Text className="text-xs text-am-muted">
                                {poi.walkingMinutes} min a pé
                              </Text>
                            ) : null}
                          </Stack>
                        </ListItem>
                      )
                    })}
                  </List>
                </Stack>
              </Card>
            </Stack>

            <Stack space={4}>
              <Stack space={2}>
                <Heading level={2} className="text-lg font-semibold text-am-foreground">
                  Composição de custo mensal
                </Heading>
                <KeyValueList
                  label="Tabela transparente de custo mensal"
                  items={costItems}
                  columns={1}
                />
              </Stack>

              {property.broker ? (
                <Card className="p-5">
                  <Stack space={3}>
                    <Heading level={3} className="text-base font-semibold text-am-foreground">
                      Corretor responsável
                    </Heading>
                    <Stack space={0.5}>
                      <Text className="text-sm font-medium text-am-foreground">
                        {property.broker.name}
                      </Text>
                      <Text className="text-xs text-am-muted">
                        CRECI: {property.broker.creci}
                      </Text>
                    </Stack>
                    {onContactBroker ? (
                      <Button
                        variant="secondary"
                        size="sm"
                        className="w-full"
                        onClick={() => onContactBroker(property)}
                      >
                        <WhatsAppIcon className="size-4" />
                        Falar com corretor
                      </Button>
                    ) : null}
                  </Stack>
                </Card>
              ) : null}
            </Stack>
          </Grid>
        </Stack>
      </Article>
    </Region>
  )
}
