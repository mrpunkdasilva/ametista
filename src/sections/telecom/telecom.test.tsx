import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import {
  EsimProvisioningPanel,
  TelecomBillingCenter,
  TelecomPlanCatalog,
  type TelecomInvoiceItem,
  type TelecomPlanOption,
  type TelecomSubscriberLine,
} from './index'

const samplePlans: TelecomPlanOption[] = [
  {
    id: 'plan-5g-50',
    name: 'Opala 5G 50 GB',
    category: 'mobile-postpaid',
    monthlyFee: 100,
    dataAllowanceGb: 50,
    includedMinutes: null,
    esimReady: true,
    speedLabel: '5G Ultra • 1 Gbps',
    perks: ['Unlimited national voice', 'Instant eSIM QR'],
    recommended: true,
  },
  {
    id: 'plan-fiber-800',
    name: 'Opala Fiber 800 Mbps',
    category: 'fiber-broadband',
    monthlyFee: 140,
    dataAllowanceGb: -1,
    includedMinutes: null,
    esimReady: false,
    speedLabel: '800 Mbps symmetrical FTTH',
    perks: ['Wi-Fi 6E router included'],
  },
  {
    id: 'plan-travel-esim',
    name: 'Global Roam eSIM 20 GB',
    category: 'esim-travel',
    monthlyFee: 160,
    dataAllowanceGb: 20,
    includedMinutes: 120,
    esimReady: true,
    roamingRegions: 'Americas & Europe',
    perks: ['Works in 68 countries'],
  },
]

const sampleLines: TelecomSubscriberLine[] = [
  {
    id: 'line-1',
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
    dataUsedGb: 43,
    includedMinutes: null,
    billingCycleEnd: '2026-12-31',
    esimStatus: 'pending-download',
    lineStatus: 'connected',
    roamingEnabled: false,
    fiveGPriority: true,
  },
]

const sampleInvoices: TelecomInvoiceItem[] = [
  {
    invoiceId: 'INV-2026-1201',
    accountNumber: '0098765432',
    customerName: 'Ana Clara Souza',
    billingPeriod: 'December 2026',
    dueDate: '2026-12-25',
    basePlanAmount: 100,
    roamingCharges: 30,
    addOnCharges: 10,
    discountAmount: 5,
    status: 'pending',
    pixCode: '00020126580014br.gov.bcb.pix0136opala-inv-2026-1201',
    boletoBarcode: '34191.79001 01043.510047 91020.150008 4 98420000013500',
  },
  {
    invoiceId: 'INV-2026-1101',
    accountNumber: '0098765432',
    customerName: 'Ana Clara Souza',
    billingPeriod: 'November 2026',
    dueDate: '2026-11-25',
    basePlanAmount: 100,
    roamingCharges: 0,
    addOnCharges: 0,
    discountAmount: 5,
    status: 'overdue',
  },
]

describe('Telecom Sections', () => {
  it('filters plans by category, search, eSIM switch, and selects a plan in TelecomPlanCatalog', async () => {
    const user = userEvent.setup()
    const onSelectPlan = vi.fn()

    const { container } = render(
      <TelecomPlanCatalog plans={samplePlans} onSelectPlan={onSelectPlan} />,
    )

    expect(screen.getByRole('region', { name: 'Telecom Plans & Connectivity' })).toBeInTheDocument()
    expect(screen.getByText('Opala 5G 50 GB')).toBeInTheDocument()
    expect(screen.getByText('Opala Fiber 800 Mbps')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Travel eSIM' }))
    expect(screen.getByText('Global Roam eSIM 20 GB')).toBeInTheDocument()
    expect(screen.queryByText('Opala 5G 50 GB')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'All plans' }))
    await user.click(screen.getByRole('switch', { name: /eSIM compatible only/i }))
    expect(screen.queryByText('Opala Fiber 800 Mbps')).not.toBeInTheDocument()

    await user.type(screen.getByLabelText('Search plans'), 'Opala 5G')
    expect(screen.getByText('Opala 5G 50 GB')).toBeInTheDocument()
    expect(screen.queryByText('Global Roam eSIM 20 GB')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Select plan' }))
    expect(onSelectPlan).toHaveBeenCalledWith({
      plan: samplePlans[0],
      autoDebitEnabled: true,
      effectiveMonthlyFee: 95,
    })
    expect(screen.getByRole('button', { name: 'Selected plan' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )

    await expectNoA11yViolations(container)
  })

  it('shows empty state and clears filters in TelecomPlanCatalog', async () => {
    const user = userEvent.setup()
    const { container } = render(<TelecomPlanCatalog plans={samplePlans} />)

    await user.type(screen.getByLabelText('Search plans'), 'nonexistent-plan-xyz')
    expect(screen.getByText('No plans match your filters')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Clear filters' }))
    expect(screen.getByText('Opala 5G 50 GB')).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('renders eSIM QR, validates/updates device EID, switches tabs, and toggles controls in EsimProvisioningPanel', async () => {
    const user = userEvent.setup()
    const onUpdateEid = vi.fn()
    const onRefreshQr = vi.fn()
    const onToggleLineSetting = vi.fn()
    const onChangeEsimStatus = vi.fn()

    const { container } = render(
      <EsimProvisioningPanel
        lines={sampleLines}
        onUpdateEid={onUpdateEid}
        onRefreshQr={onRefreshQr}
        onToggleLineSetting={onToggleLineSetting}
        onChangeEsimStatus={onChangeEsimStatus}
      />,
    )

    expect(
      screen.getByRole('region', { name: 'eSIM Provisioning & Line Monitor' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Approaching monthly data cap')).toBeInTheDocument()
    expect(screen.getByText('LPA:1$smdp.opala-telecom.example$ACT-9988-XYZ')).toBeInTheDocument()
    expect(screen.getByText('8955 0100 1234 5678 9012')).toBeInTheDocument()

    // Invalid EID submission displays accessible field error
    const eidInput = screen.getByLabelText(/Bind new device EID/i)
    await user.type(eidInput, '1234')
    await user.click(screen.getByRole('button', { name: /Verify & bind EID/i }))
    expect(screen.getByText('Enter a valid 32-character hexadecimal EID.')).toBeInTheDocument()
    expect(eidInput).toHaveAttribute('aria-invalid', 'true')

    // Valid EID submission normalizes and updates
    await user.clear(eidInput)
    await user.type(eidInput, '8904-9032-0010-0888-2600-0123-4567-ccdd')
    await user.click(screen.getByRole('button', { name: /Verify & bind EID/i }))
    expect(onUpdateEid).toHaveBeenCalledWith({
      lineId: 'line-1',
      eidNormalized: '8904903200100888260001234567CCDD',
      lpaUri: 'LPA:1$smdp.opala-telecom.example$ACT-9988-XYZ',
    })
    expect(screen.getByText('8904903200100888260001234567CCDD')).toBeInTheDocument()

    // Switch to Provisioning Steps tab and activate eSIM
    await user.click(screen.getByRole('tab', { name: 'Provisioning Steps' }))
    await user.click(screen.getByRole('button', { name: 'Activate eSIM' }))
    expect(onChangeEsimStatus).toHaveBeenCalledWith({
      lineId: 'line-1',
      nextStatus: 'active',
    })

    // Switch to Line & Data Controls tab and toggle roaming
    await user.click(screen.getByRole('tab', { name: 'Line & Data Controls' }))
    await user.click(screen.getByRole('switch', { name: /International roaming/i }))
    expect(onToggleLineSetting).toHaveBeenCalledWith({
      lineId: 'line-1',
      setting: 'roaming',
      enabled: true,
    })

    await expectNoA11yViolations(container)
  })

  it('inspects breakdown, validates/submits dispute, toggles auto-debit, and pays invoice in TelecomBillingCenter', async () => {
    const user = userEvent.setup()
    const onToggleAutoDebit = vi.fn()
    const onPayInvoice = vi.fn()
    const onContestInvoice = vi.fn()

    const { container } = render(
      <TelecomBillingCenter
        invoices={sampleInvoices}
        accountNumber="0098765432"
        customerName="Ana Clara Souza"
        onToggleAutoDebit={onToggleAutoDebit}
        onPayInvoice={onPayInvoice}
        onContestInvoice={onContestInvoice}
      />,
    )

    expect(screen.getByRole('region', { name: 'Telecom Billing & Invoices' })).toBeInTheDocument()
    expect(screen.getAllByText('ACC-9876-5432').length).toBeGreaterThanOrEqual(1)
    expect(screen.getAllByText('INV-2026-1201').length).toBeGreaterThanOrEqual(1)

    // Toggle auto-debit
    await user.click(screen.getByRole('switch', { name: /Auto-debit active/i }))
    expect(onToggleAutoDebit).toHaveBeenCalledWith(false)
    expect(screen.getByText('Auto-debit paused')).toBeInTheDocument()

    // Open dispute form and test validation
    await user.click(screen.getByRole('button', { name: 'Contest charge' }))
    await user.click(screen.getByRole('button', { name: 'Submit dispute' }))
    expect(
      screen.getByText('Describe the disputed charge with at least 10 characters.'),
    ).toBeInTheDocument()

    // Submit valid dispute
    await user.type(
      screen.getByLabelText(/Dispute details/i),
      'Roaming fee charged while airplane mode was enabled.',
    )
    await user.click(screen.getByRole('button', { name: 'Submit dispute' }))
    expect(onContestInvoice).toHaveBeenCalledWith(
      expect.objectContaining({
        reason: 'unrecognized-roaming',
        details: 'Roaming fee charged while airplane mode was enabled.',
      }),
    )
    expect(screen.getByText('Dispute registered')).toBeInTheDocument()

    // Pay the overdue November invoice
    await user.click(screen.getByRole('button', { name: 'View breakdown' }))
    await user.click(screen.getByRole('button', { name: 'Pay invoice' }))
    expect(onPayInvoice).toHaveBeenCalledTimes(1)
    expect(screen.getByText('Payment recorded')).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })
})
