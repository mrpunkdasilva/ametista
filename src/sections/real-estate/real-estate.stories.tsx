import type { Meta, StoryObj } from '@storybook/react-vite'
import { Stack } from '../../primitives'
import {
  CreditProposalFlow,
  MapSplitView,
  MortgageSimulatorCard,
  PropertyDetailPage,
  PropertySearch,
  VisitScheduler,
  type PropertyDetailData,
  type PropertyListing,
} from './index'

const meta: Meta = {
  title: 'Solutions/Real Estate/Real Estate Suite',
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Complete real-estate & brokerage suite: `PropertySearch`, `MapSplitView`, `PropertyDetailPage`, `MortgageSimulatorCard`, `VisitScheduler`, and `CreditProposalFlow`.',
      },
    },
  },
}

export default meta

type Story = StoryObj

const sampleProperties: PropertyListing[] = [
  {
    id: 'prop-1',
    title: 'Apartamento Jardim Europa com Varanda Gourmet',
    purpose: 'buy',
    propertyType: 'apartment',
    neighborhood: 'Pinheiros',
    city: 'São Paulo',
    price: 980000,
    condoFee: 1150,
    iptuMonthly: 320,
    areaSqm: 96,
    bedrooms: 3,
    bathrooms: 2,
    parkingSpaces: 2,
    petFriendly: true,
    financingEligible: true,
    highlightBadge: 'Exclusivo',
    coordinates: { x: 28, y: 38 },
  },
  {
    id: 'prop-2',
    title: 'Studio Moderno Próximo ao Metrô Fradique',
    purpose: 'rent',
    propertyType: 'studio',
    neighborhood: 'Pinheiros',
    city: 'São Paulo',
    price: 3800,
    condoFee: 680,
    iptuMonthly: 180,
    areaSqm: 42,
    bedrooms: 1,
    bathrooms: 1,
    parkingSpaces: 1,
    petFriendly: true,
    financingEligible: false,
    coordinates: { x: 54, y: 58 },
  },
  {
    id: 'prop-3',
    title: 'Residencial Vila Nova — Lançamento',
    purpose: 'launch',
    propertyType: 'apartment',
    neighborhood: 'Vila Mariana',
    city: 'São Paulo',
    price: 760000,
    condoFee: 790,
    iptuMonthly: 210,
    areaSqm: 74,
    bedrooms: 2,
    bathrooms: 2,
    parkingSpaces: 1,
    petFriendly: false,
    financingEligible: true,
    highlightBadge: 'Na planta',
    coordinates: { x: 74, y: 32 },
  },
]

const samplePropertyDetail: PropertyDetailData = {
  id: 'prop-1',
  title: 'Apartamento Jardim Europa com Varanda Gourmet',
  purpose: 'rent',
  address: 'Rua dos Pinheiros, 840',
  neighborhood: 'Pinheiros',
  city: 'São Paulo',
  areaSqm: 96,
  bedrooms: 3,
  suites: 1,
  bathrooms: 2,
  parkingSpaces: 2,
  floor: '8º andar',
  petFriendly: true,
  financingEligible: true,
  description:
    'Apartamento amplo com iluminação natural da manhã, varanda integrada à sala, cozinha planejada e lazer completo no condomínio.',
  features: [
    'Varanda gourmet com churrasqueira',
    'Armários planejados em todos os quartos',
    'Portaria 24h e bicicletário',
    'Piscina climatizada e academia',
  ],
  galleryImages: [
    {
      id: 'img-1',
      src: 'https://placehold.co/960x540/eef2ff/312e81?text=Living+Integrado',
      alt: 'Sala de estar integrada à varanda gourmet',
      caption: 'Living com iluminação natural',
    },
    {
      id: 'img-2',
      src: 'https://placehold.co/960x540/ecfdf5/065f46?text=Suite+Master',
      alt: 'Suíte principal com armários planejados',
      caption: 'Suíte principal',
    },
  ],
  floorPlanImages: [
    {
      id: 'fp-1',
      src: 'https://placehold.co/960x540/f8fafc/334155?text=Planta+Baixa+96m2',
      alt: 'Planta baixa técnica de 96 metros quadrados com 3 quartos',
      caption: 'Planta tipo — 96 m² privativos',
    },
  ],
  virtualTourSummary:
    'Tour em alta definição percorrendo sala, varanda, cozinha, suíte e área de lazer.',
  costs: {
    baseAmount: 4800,
    baseLabel: 'Aluguel mensal',
    condoFee: 1150,
    iptuMonthly: 320,
    fireInsurance: 85,
  },
  nearbyPois: [
    {
      id: 'poi-1',
      name: 'Estação Fradique Coutinho (Linha 4)',
      category: 'metro',
      distanceLabel: '350 m',
      walkingMinutes: 4,
    },
    {
      id: 'poi-2',
      name: 'Colégio Santa Cruz',
      category: 'school',
      distanceLabel: '900 m',
      walkingMinutes: 11,
    },
    {
      id: 'poi-3',
      name: 'Empório Pinheiros',
      category: 'market',
      distanceLabel: '220 m',
      walkingMinutes: 3,
    },
    {
      id: 'poi-4',
      name: 'Parque Villa-Lobos',
      category: 'park',
      distanceLabel: '1,8 km',
    },
  ],
  broker: {
    name: 'Mariana Alencar',
    creci: '198420-F',
    phone: '5511999991234',
  },
}

export const SearchAndFilters: Story = {
  name: 'PropertySearch',
  render: () => <PropertySearch properties={sampleProperties} />,
}

export const MapSplitSearch: Story = {
  name: 'MapSplitView',
  render: () => <MapSplitView properties={sampleProperties} />,
}

export const PropertyDetail: Story = {
  name: 'PropertyDetailPage',
  render: () => (
    <PropertyDetailPage
      property={samplePropertyDetail}
      onScheduleVisit={() => {}}
      onSimulateMortgage={() => {}}
      onOpenVirtualTour={() => {}}
      onContactBroker={() => {}}
    />
  ),
}

export const MortgageVisitAndProposal: Story = {
  name: 'MortgageSimulatorCard, VisitScheduler & CreditProposalFlow',
  render: () => (
    <Stack space={6}>
      <MortgageSimulatorCard />
      <VisitScheduler propertyTitle={samplePropertyDetail.title} />
      <CreditProposalFlow propertyTitle={samplePropertyDetail.title} />
    </Stack>
  ),
}
