import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import {
  buildBrokerWhatsAppUrl,
  calculateMonthlyHousingTotal,
  formatPropertyArea,
  formatRealEstateCurrency,
  RealEstateDomain,
} from '../../domains/real-estate'
import { expectNoA11yViolations } from '../../tests/a11y'
import {
  calculateMortgageSimulation,
  CreditProposalFlow,
  MapSplitView,
  MortgageSimulatorCard,
  PropertyDetailPage,
  PropertySearch,
  VisitScheduler,
  type PropertyDetailData,
  type PropertyListing,
} from './index'

const sampleListings: PropertyListing[] = [
  {
    id: 'prop-1',
    title: 'Apartamento Jardim Europa',
    purpose: 'buy',
    propertyType: 'apartment',
    neighborhood: 'Pinheiros',
    city: 'São Paulo',
    price: 900000,
    condoFee: 1100,
    iptuMonthly: 300,
    areaSqm: 95,
    bedrooms: 3,
    bathrooms: 2,
    parkingSpaces: 2,
    petFriendly: true,
    financingEligible: true,
    coordinates: { x: 25, y: 35 },
  },
  {
    id: 'prop-2',
    title: 'Studio Vila Madalena',
    purpose: 'rent',
    propertyType: 'studio',
    neighborhood: 'Vila Madalena',
    city: 'São Paulo',
    price: 3500,
    condoFee: 600,
    iptuMonthly: 150,
    areaSqm: 40,
    bedrooms: 1,
    bathrooms: 1,
    parkingSpaces: 1,
    petFriendly: false,
    financingEligible: false,
    coordinates: { x: 60, y: 55 },
  },
  {
    id: 'prop-3',
    title: 'Residencial Horizonte',
    purpose: 'launch',
    propertyType: 'apartment',
    neighborhood: 'Moema',
    city: 'São Paulo',
    price: 750000,
    condoFee: 800,
    iptuMonthly: 200,
    areaSqm: 72,
    bedrooms: 2,
    bathrooms: 2,
    parkingSpaces: 1,
    petFriendly: true,
    financingEligible: true,
    coordinates: { x: 80, y: 25 },
  },
]

const sampleDetail: PropertyDetailData = {
  id: 'prop-1',
  title: 'Apartamento Jardim Europa',
  purpose: 'rent',
  address: 'Rua dos Pinheiros, 840',
  neighborhood: 'Pinheiros',
  city: 'São Paulo',
  areaSqm: 95,
  bedrooms: 3,
  suites: 1,
  bathrooms: 2,
  parkingSpaces: 2,
  petFriendly: true,
  financingEligible: true,
  description: 'Apartamento iluminado com varanda gourmet e lazer completo.',
  features: ['Varanda gourmet', 'Portaria 24h'],
  galleryImages: [
    {
      id: 'img-1',
      src: 'https://placehold.co/800x450?text=Foto+1',
      alt: 'Sala de estar',
    },
  ],
  floorPlanImages: [
    {
      id: 'fp-1',
      src: 'https://placehold.co/800x450?text=Planta',
      alt: 'Planta baixa 95m2',
    },
  ],
  costs: {
    baseAmount: 4200,
    baseLabel: 'Aluguel mensal',
    condoFee: 1100,
    iptuMonthly: 300,
    fireInsurance: 80,
  },
  nearbyPois: [
    {
      id: 'poi-1',
      name: 'Metrô Fradique Coutinho',
      category: 'metro',
      distanceLabel: '350 m',
      walkingMinutes: 4,
    },
  ],
  broker: {
    name: 'Mariana Alencar',
    creci: '198420-F',
  },
}

describe('Real Estate section and domain', () => {
  it('filters listings by purpose, pet-friendly, and financing in PropertySearch', async () => {
    const user = userEvent.setup()
    const onSelectProperty = vi.fn()

    const { container } = render(
      <PropertySearch properties={sampleListings} onSelectProperty={onSelectProperty} />,
    )

    expect(screen.getByText('Apartamento Jardim Europa')).toBeInTheDocument()
    expect(screen.getByText('Studio Vila Madalena')).toBeInTheDocument()
    expect(screen.getByText('Residencial Horizonte')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Alugar' }))
    expect(screen.queryByText('Apartamento Jardim Europa')).not.toBeInTheDocument()
    expect(screen.getByText('Studio Vila Madalena')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Todos' }))
    await user.click(screen.getByLabelText('Aceita financiamento'))
    expect(screen.queryByText('Studio Vila Madalena')).not.toBeInTheDocument()
    expect(screen.getByText('Apartamento Jardim Europa')).toBeInTheDocument()

    await user.click(
      screen.getAllByRole('button', { name: /Ver detalhes do imóvel/i })[0],
    )
    expect(onSelectProperty).toHaveBeenCalledWith(sampleListings[0])

    await expectNoA11yViolations(container)
  })

  it('synchronizes map pins and property list in MapSplitView', async () => {
    const user = userEvent.setup()
    const onSelectProperty = vi.fn()

    const { container } = render(
      <MapSplitView properties={sampleListings} onSelectProperty={onSelectProperty} />,
    )

    const pinButton = screen.getByRole('button', {
      name: /Studio Vila Madalena/i,
    })
    await user.click(pinButton)

    expect(onSelectProperty).toHaveBeenCalledWith(sampleListings[1])
    expect(pinButton).toHaveAttribute('aria-pressed', 'true')

    await expectNoA11yViolations(container)
  })

  it('renders MediaGallery, Floor Plan tab, transparent monthly costs, and POIs in PropertyDetailPage', async () => {
    const user = userEvent.setup()
    const onOpenVirtualTour = vi.fn()

    const { container } = render(
      <PropertyDetailPage
        property={sampleDetail}
        onOpenVirtualTour={onOpenVirtualTour}
        onScheduleVisit={vi.fn()}
        onSimulateMortgage={vi.fn()}
        onContactBroker={vi.fn()}
      />,
    )

    expect(screen.getByText(/Custo mensal total transparente/i)).toBeInTheDocument()
    expect(screen.getByText(/Metrô Fradique Coutinho/i)).toBeInTheDocument()

    await user.click(screen.getByRole('tab', { name: /Planta Baixa/i }))
    expect(screen.getByText(/95 m² privativos/i)).toBeInTheDocument()

    await user.click(screen.getByRole('tab', { name: /Tour Virtual/i }))
    await user.click(screen.getByRole('button', { name: /Abrir tour virtual/i }))
    expect(onOpenVirtualTour).toHaveBeenCalledWith(sampleDetail)

    await expectNoA11yViolations(container)
  })

  it('calculates SAC and Price mortgage simulations accurately', () => {
    const sac = calculateMortgageSimulation({
      propertyValue: 500000,
      downPayment: 100000,
      termYears: 20,
      annualInterestRate: 12,
      system: 'SAC',
    })
    const price = calculateMortgageSimulation({
      propertyValue: 500000,
      downPayment: 100000,
      termYears: 20,
      annualInterestRate: 12,
      system: 'PRICE',
    })

    expect(sac.financedAmount).toBe(400000)
    expect(sac.downPaymentPercent).toBe(20)
    expect(sac.firstInstallment).toBeGreaterThan(sac.lastInstallment)
    expect(price.firstInstallment).toBeCloseTo(price.lastInstallment, 2)
    expect(sac.recommendedMonthlyIncome).toBeCloseTo(sac.firstInstallment / 0.3, 2)
  })

  it('interacts with MortgageSimulatorCard, VisitScheduler, and CreditProposalFlow cleanly', async () => {
    const user = userEvent.setup()
    const onApplySimulation = vi.fn()
    const onScheduleVisit = vi.fn()
    const onSubmitProposal = vi.fn()

    const { container } = render(
      <>
        <MortgageSimulatorCard onApplySimulation={onApplySimulation} />
        <VisitScheduler
          propertyTitle="Apartamento Jardim Europa"
          onScheduleVisit={onScheduleVisit}
        />
        <CreditProposalFlow
          propertyTitle="Apartamento Jardim Europa"
          onSubmitProposal={onSubmitProposal}
        />
      </>,
    )

    await user.click(screen.getByRole('button', { name: /Usar simulação na proposta/i }))
    expect(onApplySimulation).toHaveBeenCalledTimes(1)

    await user.click(screen.getByLabelText(/Tour ao vivo por vídeo/i))
    const nameInputs = screen.getAllByLabelText(/Nome completo/i)
    await user.type(nameInputs[0], 'Carlos Silva')
    await user.type(screen.getByLabelText(/WhatsApp \/ Telefone/i), '11999998888')
    await user.click(screen.getByRole('button', { name: /Confirmar agendamento/i }))
    expect(onScheduleVisit).toHaveBeenCalledWith(
      expect.objectContaining({
        modality: 'video',
        visitorName: 'Carlos Silva',
      }),
    )

    await user.type(screen.getByLabelText(/CPF \/ CNPJ/i), '123.456.789-00')
    await user.type(nameInputs[1], 'Carlos Silva')
    await user.type(screen.getByLabelText(/E-mail para contrato/i), 'carlos@exemplo.com')
    await user.click(screen.getByRole('button', { name: /Avançar para documentos/i }))
    await user.click(screen.getByLabelText(/Autorizo a consulta de crédito/i))
    await user.click(screen.getByRole('button', { name: /Enviar proposta para análise/i }))

    expect(onSubmitProposal).toHaveBeenCalledWith(
      expect.objectContaining({
        applicantName: 'Carlos Silva',
        consentAccepted: true,
      }),
    )
    expect(screen.getByText(/Conferência documental/i)).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('exposes RealEstateDomain helpers and metadata', () => {
    expect(RealEstateDomain.propertyPurposeMeta.launch.label).toBe('Lançamento')
    expect(formatPropertyArea(85)).toBe('85 m²')
    expect(formatRealEstateCurrency(1500)).toContain('1.500')
    expect(
      calculateMonthlyHousingTotal({
        baseAmount: 3000,
        baseLabel: 'Aluguel',
        condoFee: 600,
        iptuMonthly: 150,
        fireInsurance: 50,
      }),
    ).toBe(3800)
    expect(buildBrokerWhatsAppUrl('+55 (11) 99999-0000', 'Olá')).toBe(
      'https://wa.me/5511999990000?text=Ol%C3%A1',
    )
  })
})
