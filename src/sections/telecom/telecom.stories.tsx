import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Stack, Text } from '../../primitives'
import {
  EsimProvisioningPanel,
  TelecomBillingCenter,
  TelecomPlanCatalog,
  type TelecomInvoiceItem,
  type TelecomPlanOption,
  type TelecomSubscriberLine,
} from './index'

const meta: Meta = {
  title: 'Solutions/Telecom/Telecom Suite',
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Telecom, plans, eSIM provisioning & billing suite: `TelecomPlanCatalog`, `EsimProvisioningPanel`, and `TelecomBillingCenter`.',
      },
    },
  },
}

export default meta

type Story = StoryObj

const samplePlans: TelecomPlanOption[] = [
  {
    id: 'plan-5g-50',
    name: 'Opala 5G 50 GB',
    category: 'mobile-postpaid',
    monthlyFee: 119.9,
    dataAllowanceGb: 50,
    includedMinutes: null,
    esimReady: true,
    speedLabel: '5G Ultra • up to 1.2 Gbps',
    perks: [
      'Unlimited national calls and SMS',
      'Zero-rating messaging and navigation apps',
      'Instant digital eSIM activation',
    ],
    recommended: true,
  },
  {
    id: 'plan-prepaid-15',
    name: 'Flex Prepaid 15 GB',
    category: 'mobile-prepaid',
    monthlyFee: 39.9,
    dataAllowanceGb: 15,
    includedMinutes: 200,
    esimReady: true,
    speedLabel: '4.5G / 5G • 30-day cycle',
    perks: ['Unused weekend data rollover', 'Top up anytime via Pix or card'],
  },
  {
    id: 'plan-fiber-800',
    name: 'Opala Fiber 800 Mbps',
    category: 'fiber-broadband',
    monthlyFee: 139.9,
    dataAllowanceGb: -1,
    includedMinutes: null,
    esimReady: false,
    speedLabel: '800 Mbps symmetrical FTTH',
    perks: ['Wi-Fi 6E dual-band mesh router included', 'Low-latency gaming & streaming routing'],
  },
  {
    id: 'plan-travel-esim',
    name: 'Global Roam eSIM 20 GB',
    category: 'esim-travel',
    monthlyFee: 169.0,
    dataAllowanceGb: 20,
    includedMinutes: 120,
    esimReady: true,
    roamingRegions: 'Americas, Europe & UK (68 countries)',
    perks: [
      'Keep your primary WhatsApp number active',
      'Activate via GSMA QR code in under 2 minutes',
    ],
  },
  {
    id: 'plan-corp-sip',
    name: 'Enterprise SIP & Fleet 250 GB',
    category: 'corporate-trunk',
    monthlyFee: 549.0,
    dataAllowanceGb: 250,
    includedMinutes: null,
    esimReady: true,
    speedLabel: 'Shared pool • SLA 99.95%',
    perks: [
      'Up to 15 shared eSIM corporate handsets',
      'Dedicated account NOC and priority routing',
    ],
  },
]

const sampleLines: TelecomSubscriberLine[] = [
  {
    id: 'line-primary',
    subscriberName: 'Ana Clara Souza',
    msisdn: '5511987654321',
    iccid: '89550100123456789012',
    eid: '890490320010088826000123456789ab',
    smdpAddress: 'smdp.opala-telecom.example',
    activationCode: 'ACT-9988-XYZ',
    planName: 'Opala 5G 50 GB',
    category: 'mobile-postpaid',
    monthlyFee: 119.9,
    dataAllowanceGb: 50,
    dataUsedGb: 43.2,
    includedMinutes: null,
    billingCycleEnd: '2026-12-31',
    esimStatus: 'pending-download',
    lineStatus: 'connected',
    roamingEnabled: false,
    fiveGPriority: true,
  },
  {
    id: 'line-travel',
    subscriberName: 'Ana Clara Souza (Travel)',
    msisdn: '5511991122334',
    iccid: '89550100998877665544',
    eid: '890490320010088826000123456789ab',
    smdpAddress: 'travel-smdp.opala-telecom.example',
    activationCode: 'TRV-4410-EU',
    planName: 'Global Roam eSIM 20 GB',
    category: 'esim-travel',
    monthlyFee: 169.0,
    dataAllowanceGb: 20,
    dataUsedGb: 21.4,
    includedMinutes: 120,
    billingCycleEnd: '2026-12-28',
    esimStatus: 'active',
    lineStatus: 'throttled',
    roamingEnabled: true,
    fiveGPriority: false,
  },
]

const sampleInvoices: TelecomInvoiceItem[] = [
  {
    invoiceId: 'INV-2026-1201',
    accountNumber: '0098765432',
    customerName: 'Ana Clara Souza',
    billingPeriod: 'December 2026',
    dueDate: '2026-12-25',
    basePlanAmount: 119.9,
    roamingCharges: 38.5,
    addOnCharges: 14.9,
    discountAmount: 10.0,
    status: 'pending',
    pixCode: '00020126580014br.gov.bcb.pix0136opala-telecom-inv-2026-12015204000053039865802BR',
    boletoBarcode: '34191.79001 01043.510047 91020.150008 4 98420000016330',
  },
  {
    invoiceId: 'INV-2026-1101',
    accountNumber: '0098765432',
    customerName: 'Ana Clara Souza',
    billingPeriod: 'November 2026',
    dueDate: '2026-11-25',
    basePlanAmount: 119.9,
    roamingCharges: 0,
    addOnCharges: 0,
    discountAmount: 5.99,
    status: 'paid',
  },
  {
    invoiceId: 'INV-2026-1001',
    accountNumber: '0098765432',
    customerName: 'Ana Clara Souza',
    billingPeriod: 'October 2026',
    dueDate: '2026-10-25',
    basePlanAmount: 119.9,
    roamingCharges: 22.0,
    addOnCharges: 0,
    discountAmount: 0,
    status: 'overdue',
    pixCode: '00020126580014br.gov.bcb.pix0136opala-telecom-inv-2026-10015204000053039865802BR',
  },
]

function CompleteTelecomSuiteDemo() {
  const [lastEvent, setLastEvent] = useState<string | null>(null)

  return (
    <Stack space={10}>
      {lastEvent ? (
        <Text variant="caption" className="font-medium text-am-primary">
          {lastEvent}
        </Text>
      ) : null}

      <TelecomPlanCatalog
        plans={samplePlans}
        onSelectPlan={({ plan, effectiveMonthlyFee }) =>
          setLastEvent(`Selected ${plan.name} at R$ ${effectiveMonthlyFee.toFixed(2)}/mo.`)
        }
      />

      <EsimProvisioningPanel
        lines={sampleLines}
        onUpdateEid={({ eidNormalized }) =>
          setLastEvent(`Bound EID ${eidNormalized} to subscriber profile.`)
        }
        onRefreshQr={({ activationCode }) =>
          setLastEvent(`Issued fresh eSIM activation code ${activationCode}.`)
        }
      />

      <TelecomBillingCenter
        invoices={sampleInvoices}
        accountNumber="0098765432"
        customerName="Ana Clara Souza"
        onPayInvoice={(summary) =>
          setLastEvent(`Settled ${summary.invoiceId} (${summary.totalFormatted}).`)
        }
        onContestInvoice={({ summary, reason }) =>
          setLastEvent(`Disputed ${summary.invoiceId} (${reason}).`)
        }
      />
    </Stack>
  )
}

export const CompleteTelecomSuite: Story = {
  name: 'Complete Telecom Suite',
  render: () => <CompleteTelecomSuiteDemo />,
}

export const PlanCatalog: Story = {
  name: 'TelecomPlanCatalog',
  render: () => <TelecomPlanCatalog plans={samplePlans} />,
}

export const EsimProvisioning: Story = {
  name: 'EsimProvisioningPanel',
  render: () => <EsimProvisioningPanel lines={sampleLines} />,
}

export const BillingCenter: Story = {
  name: 'TelecomBillingCenter',
  render: () => (
    <TelecomBillingCenter
      invoices={sampleInvoices}
      accountNumber="0098765432"
      customerName="Ana Clara Souza"
    />
  ),
}
