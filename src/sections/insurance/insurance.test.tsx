import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import {
  calculateBrokerCommission,
  calculateInstallmentValue,
  formatInsuranceCurrency,
  InsuranceDomain,
} from '../../domains/insurance'
import { expectNoA11yViolations } from '../../tests/a11y'
import {
  BrokerCommissionDashboard,
  ClaimTracker,
  MultiInsurerQuote,
  PolicyAndEndorsementPanel,
  type InsurancePolicyItem,
  type InsurerQuotePlan,
} from './index'

const sampleQuotes: InsurerQuotePlan[] = [
  {
    id: 'q-auto-1',
    insurerName: 'Porto Seguro',
    planName: 'Auto Compreensivo Plus',
    category: 'auto',
    annualPremium: 3600,
    coverageLimit: 120000,
    deductibleAmount: 4000,
    coverages: ['Colisão e roubo 100% FIPE', 'Guincho ilimitado 24h'],
    recommended: true,
  },
  {
    id: 'q-cons-1',
    insurerName: 'Rodobens Consórcios',
    planName: 'Carta Imobiliária 300k',
    category: 'consortium',
    annualPremium: 300000,
    coverageLimit: 300000,
    deductibleAmount: 0,
    coverages: ['Sem juros', 'Uso do FGTS para lance'],
    consortiumDetails: {
      termMonths: 180,
      adminFeePercent: 16,
      monthlyInstallment: 1933.33,
    },
  },
  {
    id: 'q-health-1',
    insurerName: 'Bradesco Saúde',
    planName: 'Top Nacional',
    category: 'health',
    annualPremium: 9600,
    coverageLimit: 500000,
    deductibleAmount: 0,
    coverages: ['Rede nacional com reembolso', 'Telemedicina 24h'],
  },
]

const samplePolicies: InsurancePolicyItem[] = [
  {
    id: 'pol-1',
    policyNumber: '0531.2026.884120',
    insurerName: 'Porto Seguro',
    planName: 'Auto Compreensivo Plus',
    category: 'auto',
    insuredAsset: 'Honda Civic Touring 2024',
    status: 'active',
    validFrom: '01/03/2026',
    validUntil: '01/03/2027',
    monthlyInstallment: 300,
    nextDueDate: '15/06/2026',
  },
  {
    id: 'pol-2',
    policyNumber: '0192.2025.441009',
    insurerName: 'Allianz Seguros',
    planName: 'Residencial Essencial',
    category: 'home',
    insuredAsset: 'Apto 84 — Vila Mariana',
    status: 'pending-renewal',
    validFrom: '20/06/2025',
    validUntil: '20/06/2026',
    monthlyInstallment: 89.9,
  },
]

describe('Insurance & Consortium Brokerage Section and Domain', () => {
  it('filters quotes by category, search query, and selects a quote in MultiInsurerQuote', async () => {
    const user = userEvent.setup()
    const onSelectQuote = vi.fn()

    const { container } = render(
      <MultiInsurerQuote quotes={sampleQuotes} onSelectQuote={onSelectQuote} />,
    )

    expect(screen.getByText('Auto Compreensivo Plus')).toBeInTheDocument()
    expect(screen.getByText('Carta Imobiliária 300k')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Consórcio' }))
    expect(screen.getByText('Carta Imobiliária 300k')).toBeInTheDocument()
    expect(screen.queryByText('Auto Compreensivo Plus')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Todos os ramos' }))
    await user.type(screen.getByLabelText('Buscar seguradora ou cobertura'), 'Bradesco')
    expect(screen.getByText('Top Nacional')).toBeInTheDocument()
    expect(screen.queryByText('Auto Compreensivo Plus')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Selecionar plano' }))
    expect(onSelectQuote).toHaveBeenCalledWith(
      expect.objectContaining({
        quote: sampleQuotes[2],
        deductibleTier: 'standard',
        installments: 12,
      }),
    )
    expect(screen.getByRole('button', { name: 'Plano selecionado' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )

    await expectNoA11yViolations(container)
  })

  it('handles card/slip downloads, renewal, and endorsement submission in PolicyAndEndorsementPanel', async () => {
    const user = userEvent.setup()
    const onDownloadCard = vi.fn()
    const onDownloadSlip = vi.fn()
    const onRequestRenewal = vi.fn()
    const onSubmitEndorsement = vi.fn()

    const { container } = render(
      <PolicyAndEndorsementPanel
        policies={samplePolicies}
        onDownloadCard={onDownloadCard}
        onDownloadSlip={onDownloadSlip}
        onRequestRenewal={onRequestRenewal}
        onSubmitEndorsement={onSubmitEndorsement}
      />,
    )

    await user.click(screen.getAllByRole('button', { name: 'Baixar carteirinha' })[0])
    expect(onDownloadCard).toHaveBeenCalledWith(samplePolicies[0])

    await user.click(screen.getAllByRole('button', { name: 'Baixar boleto' })[0])
    expect(onDownloadSlip).toHaveBeenCalledWith(samplePolicies[0])

    await user.click(screen.getByRole('button', { name: 'Renovar apólice' }))
    expect(onRequestRenewal).toHaveBeenCalledWith(samplePolicies[1])

    await user.click(screen.getAllByRole('button', { name: 'Solicitar endosso' })[0])
    await user.type(
      screen.getByLabelText('Detalhes da alteração'),
      'Troca para Toyota Corolla 2025 placa XYZ9A88',
    )
    await user.click(screen.getByRole('button', { name: 'Enviar solicitação de endosso' }))

    expect(onSubmitEndorsement).toHaveBeenCalledWith({
      policyId: 'pol-1',
      policyNumber: '0531.2026.884120',
      type: 'vehicle-swap',
      notes: 'Troca para Toyota Corolla 2025 placa XYZ9A88',
    })
    expect(screen.getByText(/Solicitação de endosso registrada/i)).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('renders claim timeline and handles document upload in ClaimTracker', async () => {
    const user = userEvent.setup()
    const onSubmitDocuments = vi.fn()

    const { container } = render(
      <ClaimTracker
        claimNumber="SIN-2026-00941"
        policyNumber="0531.2026.884120"
        insurerName="Porto Seguro"
        incidentType="Colisão traseira"
        incidentDate="10/06/2026"
        status="inspection"
        estimatedPayout={14800}
        onSubmitDocuments={onSubmitDocuments}
        steps={[
          {
            id: 's1',
            title: 'Aviso de sinistro registrado',
            timestamp: '10/06/2026',
            status: 'completed',
          },
          {
            id: 's2',
            title: 'Vistoria em oficina referenciada',
            timestamp: '12/06/2026',
            status: 'current',
          },
        ]}
      />,
    )

    expect(screen.getByText('Sinistro #SIN-2026-00941')).toBeInTheDocument()
    expect(screen.getByText('Vistoria agendada')).toBeInTheDocument()

    const fileInput = screen.getByLabelText(/Documentos do sinistro/i)
    const testFile = new File(['bo-content'], 'boletim-ocorrencia.pdf', {
      type: 'application/pdf',
    })
    await user.upload(fileInput, testFile)

    await user.click(screen.getByRole('button', { name: 'Enviar documentos do sinistro' }))
    expect(onSubmitDocuments).toHaveBeenCalledTimes(1)
    expect(screen.getByText(/1 documento\(s\) anexado\(s\)/i)).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('renders KPIs, chart, and portfolio distribution in BrokerCommissionDashboard', async () => {
    const { container } = render(
      <BrokerCommissionDashboard
        brokerName="Ametista Corretora"
        susepCode="202098412"
        totalWrittenPremium={248500}
        pendingCommissions={37275}
        activePoliciesCount={412}
        renewalRatePercent={89}
        monthlyCommissions={[
          { label: 'Jan', value: 28400 },
          { label: 'Fev', value: 31200 },
          { label: 'Mar', value: 37275 },
        ]}
        portfolioByCategory={[
          { category: 'auto', label: 'Seguro Auto', premiumTotal: 112000, sharePercent: 45 },
          { category: 'consortium', label: 'Consórcios', premiumTotal: 44700, sharePercent: 18 },
        ]}
      />,
    )

    expect(screen.getByText('Carteira & Comissões — Ametista Corretora')).toBeInTheDocument()
    expect(screen.getByText('SUSEP 202098412')).toBeInTheDocument()
    expect(screen.getByText('412')).toBeInTheDocument()
    expect(screen.getByText('89%')).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('exposes InsuranceDomain metadata and calculation helpers', () => {
    expect(InsuranceDomain.insuranceCategoryMeta.consortium.label).toBe('Consórcio')
    expect(InsuranceDomain.policyStatusMeta['pending-renewal'].tone).toBe('warning')
    expect(formatInsuranceCurrency(3600)).toContain('3.600,00')
    expect(calculateInstallmentValue(3600, 12)).toBe(300)
    expect(calculateBrokerCommission(10000, 15)).toBe(1500)
  })
})
