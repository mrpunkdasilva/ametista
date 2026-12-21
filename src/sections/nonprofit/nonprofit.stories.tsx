import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Stack } from '../../primitives'
import {
  DonationPledgeStudio,
  GrantComplianceHub,
  ImpactCampaignExplorer,
  type DonationLedgerRecord,
  type NonprofitCampaignItem,
  type NonprofitGrantRecord,
} from './index'

const meta: Meta = {
  title: 'Solutions/Nonprofit/Nonprofit Suite',
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Nonprofits, Donations & Social Impact suite: `ImpactCampaignExplorer`, `DonationPledgeStudio`, and `GrantComplianceHub`.',
      },
    },
  },
}

export default meta

type Story = StoryObj

const sampleCampaigns: NonprofitCampaignItem[] = [
  {
    id: 'cmp-edu-1',
    title: 'Winter STEM & Literacy Kits',
    organizationName: 'Ametista Community Fund',
    cause: 'education',
    status: 'active',
    raisedAmount: 42500,
    goalAmount: 50000,
    donorCount: 318,
    beneficiariesReached: 1240,
    summary:
      'Equipping 12 public neighborhood schools with bilingual STEM toolkits, reading corners, and after-school tutoring.',
    location: 'São Paulo & Campinas',
    deadlineLabel: 'Ends Dec 31, 2026',
    featured: true,
  },
  {
    id: 'cmp-hunger-1',
    title: 'Zero-Waste Community Kitchens',
    organizationName: 'Mesa Solidária Network',
    cause: 'hunger-relief',
    status: 'goal-reached',
    raisedAmount: 36400,
    goalAmount: 30000,
    donorCount: 412,
    beneficiariesReached: 3800,
    summary:
      'Daily nutritious hot meals sourced from local smallholder farms for families experiencing food insecurity.',
    location: 'Recife, PE',
    deadlineLabel: 'Goal exceeded',
  },
  {
    id: 'cmp-health-1',
    title: 'Mobile Primary Care & Vision Unit',
    organizationName: 'Instituto Saúde Para Todos',
    cause: 'healthcare',
    status: 'active',
    raisedAmount: 64000,
    goalAmount: 95000,
    donorCount: 205,
    beneficiariesReached: 2150,
    summary:
      'Funding preventive screenings, prescription eyewear, and maternal checkups across rural riverside districts.',
    location: 'Manaus, AM',
    deadlineLabel: 'Q1 2027 deployment',
  },
  {
    id: 'cmp-aid-1',
    title: 'Rapid Flood Shelter & Clean Water',
    organizationName: 'Aliança Resposta Rápida',
    cause: 'emergency-aid',
    status: 'active',
    raisedAmount: 28900,
    goalAmount: 45000,
    donorCount: 510,
    beneficiariesReached: 1920,
    summary:
      'Deploying solar water purifiers, hygiene packs, and temporary family shelter kits within 48 hours of severe storms.',
    location: 'Porto Alegre, RS',
    deadlineLabel: 'Urgent relief',
  },
]

const sampleGrants: NonprofitGrantRecord[] = [
  {
    id: 'gr-1',
    grantCode: 'GR-2026-081',
    title: 'Atlantic Watershed Reforestation Accord',
    funderName: 'Horizonte Climate Foundation',
    cause: 'environment',
    complianceStatus: 'compliant',
    awardedAmount: 180000,
    disbursedAmount: 135000,
    nextAuditDate: '2027-02-15',
    stewardName: 'Helena Tavares',
    milestones: [
      {
        id: 'm1',
        title: 'Tranche 1 — Nursery & Seedlings Released',
        description: '45,000 native saplings propagated with community cooperatives.',
        timestamp: '2026-04-10',
        dateTime: '2026-04-10',
        status: 'completed',
      },
      {
        id: 'm2',
        title: 'Tranche 2 — Mid-Year Soil & Survival Audit',
        description: 'Verified 92% sapling survival rate across 60 hectares.',
        timestamp: '2026-08-22',
        dateTime: '2026-08-22',
        status: 'completed',
      },
      {
        id: 'm3',
        title: 'Tranche 3 — Final Watershed Telemetry Report',
        description: 'Pending satellite verification and local council sign-off.',
        timestamp: '2027-02-15',
        dateTime: '2027-02-15',
        status: 'current',
      },
    ],
  },
  {
    id: 'gr-2',
    grantCode: 'GR-2026-104',
    title: 'Urban Youth Coding & Apprenticeship Fund',
    funderName: 'Fundação Futuro Aberto',
    cause: 'education',
    complianceStatus: 'review-due',
    awardedAmount: 95000,
    disbursedAmount: 47500,
    nextAuditDate: '2027-01-10',
    stewardName: 'Rafael Nogueira',
    milestones: [
      {
        id: 'm2-1',
        title: 'Cohort 1 Stipends & Equipment Disbursed',
        description: '60 laptops and transit passes delivered to first cohort.',
        timestamp: '2026-06-01',
        dateTime: '2026-06-01',
        status: 'completed',
      },
      {
        id: 'm2-2',
        title: 'Q4 Attendance & Placement Evidence Review',
        description: 'Awaiting partner employer internship evaluations.',
        timestamp: '2027-01-10',
        dateTime: '2027-01-10',
        status: 'current',
      },
    ],
  },
  {
    id: 'gr-3',
    grantCode: 'GR-2026-119',
    title: 'Emergency Cold-Chain Vaccine Logistics',
    funderName: 'Global Health Relief Alliance',
    cause: 'healthcare',
    complianceStatus: 'at-risk',
    awardedAmount: 120000,
    disbursedAmount: 60000,
    nextAuditDate: '2026-12-28',
    stewardName: 'Camila Rocha',
    milestones: [
      {
        id: 'm3-1',
        title: 'Initial Cold-Storage Solar Units Installed',
        timestamp: '2026-05-18',
        dateTime: '2026-05-18',
        status: 'completed',
      },
      {
        id: 'm3-2',
        title: 'Missing Customs Invoice Reconciliation',
        description: 'Supplemental broker documentation requested before Tranche 2.',
        timestamp: '2026-12-12',
        dateTime: '2026-12-12',
        status: 'error',
      },
    ],
  },
]

const sampleDonations: DonationLedgerRecord[] = [
  {
    id: 'don-1',
    receiptCode: 'NP-2026-000124',
    donorName: 'Clara Mendes',
    organizationName: 'Ametista Community Fund',
    taxId: '123456789',
    taxIdScheme: 'ein',
    cause: 'education',
    frequency: 'monthly',
    status: 'receipt-issued',
    amount: 150,
    donatedAt: '2026-12-19',
  },
  {
    id: 'don-2',
    receiptCode: 'NP-2026-000125',
    donorName: 'Instituto Horizonte Ltda',
    organizationName: 'Mesa Solidária Network',
    taxId: '12345678000199',
    taxIdScheme: 'cnpj',
    cause: 'hunger-relief',
    frequency: 'quarterly',
    status: 'received',
    amount: 2500,
    donatedAt: '2026-12-18',
  },
  {
    id: 'don-3',
    receiptCode: 'NP-2026-000126',
    donorName: 'Lucas Ferreira',
    organizationName: 'Aliança Resposta Rápida',
    taxId: '987654321',
    taxIdScheme: 'ein',
    cause: 'emergency-aid',
    frequency: 'one-time',
    status: 'processing',
    amount: 75,
    donatedAt: '2026-12-20',
  },
]

function CampaignToPledgeDemo() {
  const [selectedCampaign, setSelectedCampaign] = useState<NonprofitCampaignItem>(
    sampleCampaigns[0],
  )

  return (
    <Stack space={8}>
      <ImpactCampaignExplorer
        campaigns={sampleCampaigns}
        selectedCampaignId={selectedCampaign.id}
        outreachPhone="+1 (212) 555-0144"
        onSelectCampaign={setSelectedCampaign}
      />
      <DonationPledgeStudio
        organizationName={selectedCampaign.organizationName}
        taxId="123456789"
        taxIdScheme="ein"
        campaigns={sampleCampaigns}
        selectedCampaignId={selectedCampaign.id}
        outreachPhone="+1 (212) 555-0144"
      />
    </Stack>
  )
}

export const CampaignsAndDonationFlow: Story = {
  name: 'ImpactCampaignExplorer & DonationPledgeStudio',
  render: () => <CampaignToPledgeDemo />,
}

export const CampaignExplorerOnly: Story = {
  name: 'ImpactCampaignExplorer',
  render: () => (
    <ImpactCampaignExplorer campaigns={sampleCampaigns} outreachPhone="+1 (212) 555-0144" />
  ),
}

export const PledgeStudioOnly: Story = {
  name: 'DonationPledgeStudio',
  render: () => (
    <DonationPledgeStudio
      organizationName="Ametista Community Fund"
      taxId="12345678000199"
      taxIdScheme="cnpj"
      outreachPhone="+55 11 99999-0000"
    />
  ),
}

export const GrantAndLedgerHub: Story = {
  name: 'GrantComplianceHub',
  render: () => <GrantComplianceHub grants={sampleGrants} donations={sampleDonations} />,
}
