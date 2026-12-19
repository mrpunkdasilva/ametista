import type { Meta, StoryObj } from '@storybook/react-vite'
import {
  BrokerCommissionDashboard,
  ClaimTracker,
  MultiInsurerQuote,
  PolicyAndEndorsementPanel,
  type InsurancePolicyItem,
  type InsurerQuotePlan,
} from './index'

const meta: Meta = {
  title: 'Solutions/Insurance/Insurance Suite',
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Insurance & consortium brokerage suite: `MultiInsurerQuote`, `PolicyAndEndorsementPanel`, `ClaimTracker`, and `BrokerCommissionDashboard`.',
      },
    },
  },
}

export default meta

type Story = StoryObj

const sampleQuotes: InsurerQuotePlan[] = [
  {
    id: 'q-auto-porto',
    insurerName: 'Porto Seguro',
    planName: 'Auto Compreensivo Plus',
    category: 'auto',
    annualPremium: 3600,
    coverageLimit: 120000,
    deductibleAmount: 4200,
    coverages: [
      'Colisão, incêndio e roubo/furto (100% FIPE)',
      'Danos materiais e corporais a terceiros até R$ 150 mil',
      'Guincho ilimitado 24h e carro reserva 15 dias',
    ],
    insurerRating: '4.9/5 • SUSEP 05886',
    recommended: true,
    highlightNote: 'Vistoria digital em 15 min',
  },
  {
    id: 'q-consortium-rodobens',
    insurerName: 'Rodobens Consórcios',
    planName: 'Carta Imobiliária 300k',
    category: 'consortium',
    annualPremium: 300000,
    coverageLimit: 300000,
    deductibleAmount: 0,
    coverages: [
      'Sem juros — apenas taxa de administração diluída',
      'Uso do FGTS para lance ou amortização',
      'Contemplação mensal por sorteio ou lance',
    ],
    consortiumDetails: {
      termMonths: 180,
      adminFeePercent: 16,
      monthlyInstallment: 1933.33,
    },
    insurerRating: 'Grupo ativo • BACEN',
  },
  {
    id: 'q-health-bradesco',
    insurerName: 'Bradesco Saúde',
    planName: 'Top Nacional Empresarial',
    category: 'health',
    annualPremium: 9600,
    coverageLimit: 500000,
    deductibleAmount: 0,
    coverages: [
      'Rede credenciada nacional com reembolso',
      'Acomodação em apartamento individual',
      'Telemedicina 24h sem coparticipação',
    ],
    insurerRating: 'ANS 00571-1',
  },
  {
    id: 'q-life-prudential',
    insurerName: 'Prudential',
    planName: 'Vida Resgatável Integral',
    category: 'life',
    annualPremium: 2400,
    coverageLimit: 400000,
    deductibleAmount: 0,
    coverages: [
      'Morte natural ou acidental e invalidez permanente',
      'Doenças graves com antecipação de capital',
      'Assistência funeral familiar completa',
    ],
    insurerRating: 'SUSEP 06602',
  },
]

const samplePolicies: InsurancePolicyItem[] = [
  {
    id: 'pol-1',
    policyNumber: '0531.2026.884120',
    insurerName: 'Porto Seguro',
    planName: 'Auto Compreensivo Plus',
    category: 'auto',
    insuredAsset: 'Honda Civic Touring 2024 • Placa BRA2E19',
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
    insuredAsset: 'Apto 84 — Vila Mariana, São Paulo/SP',
    status: 'pending-renewal',
    validFrom: '20/06/2025',
    validUntil: '20/06/2026',
    monthlyInstallment: 89.9,
    nextDueDate: '20/06/2026',
  },
]

export const QuoteComparator: Story = {
  name: 'MultiInsurerQuote',
  render: () => <MultiInsurerQuote quotes={sampleQuotes} />,
}

export const PoliciesAndEndorsements: Story = {
  name: 'PolicyAndEndorsementPanel',
  render: () => <PolicyAndEndorsementPanel policies={samplePolicies} />,
}

export const ClaimTracking: Story = {
  name: 'ClaimTracker',
  render: () => (
    <ClaimTracker
      claimNumber="SIN-2026-00941"
      policyNumber="0531.2026.884120"
      insurerName="Porto Seguro"
      incidentType="Colisão traseira sem vítimas"
      incidentDate="10/06/2026"
      status="inspection"
      estimatedPayout={14800}
      steps={[
        {
          id: 'step-1',
          title: 'Aviso de sinistro registrado',
          description: 'Protocolo aberto via corretora com relato inicial.',
          timestamp: '10/06/2026 • 16:40',
          status: 'completed',
        },
        {
          id: 'step-2',
          title: 'Documentação básica validada',
          description: 'CNH e CRLV conferidos automaticamente.',
          timestamp: '11/06/2026 • 09:15',
          status: 'completed',
        },
        {
          id: 'step-3',
          title: 'Vistoria em oficina referenciada',
          description: 'Aguardando envio do Boletim de Ocorrência e fotos complementares.',
          timestamp: '12/06/2026 • 14:00',
          status: 'current',
        },
        {
          id: 'step-4',
          title: 'Liberação de reparo / indenização',
          description: 'Previsão de conclusão em até 48h após vistoria.',
          status: 'upcoming',
        },
      ]}
    />
  ),
}

export const BrokerDashboard: Story = {
  name: 'BrokerCommissionDashboard',
  render: () => (
    <BrokerCommissionDashboard
      brokerName="Ametista Corretora & Consórcios"
      susepCode="202098412"
      totalWrittenPremium={248500}
      pendingCommissions={37275}
      activePoliciesCount={412}
      renewalRatePercent={89}
      monthlyCommissions={[
        { label: 'Jan', value: 28400 },
        { label: 'Fev', value: 31200 },
        { label: 'Mar', value: 29800 },
        { label: 'Abr', value: 34600 },
        { label: 'Mai', value: 32600 },
        { label: 'Jun', value: 37275 },
      ]}
      portfolioByCategory={[
        { category: 'auto', label: 'Seguro Auto', premiumTotal: 112000, sharePercent: 45 },
        { category: 'health', label: 'Plano de Saúde', premiumTotal: 64600, sharePercent: 26 },
        { category: 'consortium', label: 'Consórcios', premiumTotal: 44700, sharePercent: 18 },
        { category: 'life', label: 'Vida & Empresarial', premiumTotal: 27200, sharePercent: 11 },
      ]}
    />
  ),
}
