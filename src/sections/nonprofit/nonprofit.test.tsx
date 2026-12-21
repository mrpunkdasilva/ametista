import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import {
  DonationPledgeStudio,
  GrantComplianceHub,
  ImpactCampaignExplorer,
  type DonationLedgerRecord,
  type NonprofitCampaignItem,
  type NonprofitGrantRecord,
} from './index'

const sampleCampaigns: NonprofitCampaignItem[] = [
  {
    id: 'cmp-edu',
    title: 'Winter Learning Kits',
    organizationName: 'Ametista Community Fund',
    cause: 'education',
    status: 'active',
    raisedAmount: 8500,
    goalAmount: 10000,
    donorCount: 142,
    beneficiariesReached: 420,
    summary: 'Providing bilingual textbooks and STEM toolkits for neighborhood students.',
    location: 'São Paulo, SP',
    deadlineLabel: 'Ends Dec 31, 2026',
    featured: true,
  },
  {
    id: 'cmp-hunger',
    title: 'Neighborhood Community Kitchen',
    organizationName: 'Mesa Solidária',
    cause: 'hunger-relief',
    status: 'goal-reached',
    raisedAmount: 12000,
    goalAmount: 10000,
    donorCount: 210,
    beneficiariesReached: 1150,
    summary: 'Daily warm meals prepared with produce from regional family farms.',
    location: 'Recife, PE',
  },
]

const sampleGrants: NonprofitGrantRecord[] = [
  {
    id: 'gr-1',
    grantCode: 'GR-2026-081',
    title: 'Watershed Restoration Grant',
    funderName: 'Horizonte Climate Foundation',
    cause: 'environment',
    complianceStatus: 'compliant',
    awardedAmount: 100000,
    disbursedAmount: 75000,
    nextAuditDate: '2027-02-15',
    stewardName: 'Helena Tavares',
    milestones: [
      {
        id: 'm-1',
        title: 'Tranche 1 Seedlings Released',
        timestamp: '2026-04-10',
        dateTime: '2026-04-10',
        status: 'completed',
      },
      {
        id: 'm-2',
        title: 'Final Watershed Audit',
        timestamp: '2027-02-15',
        dateTime: '2027-02-15',
        status: 'current',
      },
    ],
  },
  {
    id: 'gr-2',
    grantCode: 'GR-2026-104',
    title: 'Youth Apprenticeship Fund',
    funderName: 'Fundação Futuro',
    cause: 'education',
    complianceStatus: 'at-risk',
    awardedAmount: 50000,
    disbursedAmount: 25000,
    nextAuditDate: '2027-01-10',
    stewardName: 'Rafael Nogueira',
    milestones: [
      {
        id: 'm-2-1',
        title: 'Cohort 1 Equipment Delivered',
        timestamp: '2026-06-01',
        dateTime: '2026-06-01',
        status: 'completed',
      },
      {
        id: 'm-2-2',
        title: 'Attendance Audit Overdue',
        timestamp: '2026-12-15',
        dateTime: '2026-12-15',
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
    donorName: 'Lucas Ferreira',
    organizationName: 'Mesa Solidária',
    taxId: '12345678000199',
    taxIdScheme: 'cnpj',
    cause: 'hunger-relief',
    frequency: 'one-time',
    status: 'processing',
    amount: 75,
    donatedAt: '2026-12-20',
  },
]

describe('Nonprofit & Social Impact Sections', () => {
  it('filters campaigns by cause and search, resets empty state, and triggers selection in ImpactCampaignExplorer', async () => {
    const user = userEvent.setup()
    const onSelectCampaign = vi.fn()
    const onDonateToCampaign = vi.fn()

    const { container } = render(
      <ImpactCampaignExplorer
        campaigns={sampleCampaigns}
        outreachPhone="+1 (212) 555-0144"
        onSelectCampaign={onSelectCampaign}
        onDonateToCampaign={onDonateToCampaign}
      />,
    )

    expect(screen.getByText('Winter Learning Kits')).toBeInTheDocument()
    expect(screen.getByText('Neighborhood Community Kitchen')).toBeInTheDocument()
    expect(screen.getByText('Showing 2 of 2 campaigns')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Hunger Relief' }))
    expect(screen.getByRole('button', { name: 'Hunger Relief' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(screen.getByText('Neighborhood Community Kitchen')).toBeInTheDocument()
    expect(screen.queryByText('Winter Learning Kits')).not.toBeInTheDocument()

    await user.type(screen.getByLabelText('Search campaigns'), 'nonexistent-query')
    expect(screen.getByText('No matching campaigns found')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Reset campaign filters' }))
    expect(screen.getByText('Winter Learning Kits')).toBeInTheDocument()
    expect(screen.getByText('Neighborhood Community Kitchen')).toBeInTheDocument()

    await user.click(screen.getAllByRole('button', { name: 'Donate to Campaign' })[0])
    expect(onSelectCampaign).toHaveBeenCalledWith(sampleCampaigns[0])
    expect(onDonateToCampaign).toHaveBeenCalledWith(sampleCampaigns[0])
    expect(screen.getByRole('button', { name: 'Selected for Gift' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )

    await expectNoA11yViolations(container)
  })

  it('validates, switches frequencies/presets, and issues a verifiable receipt in DonationPledgeStudio', async () => {
    const user = userEvent.setup()
    const onSubmitPledge = vi.fn()

    const { container } = render(
      <DonationPledgeStudio
        organizationName="Ametista Community Fund"
        taxId="123456789"
        taxIdScheme="ein"
        outreachPhone="+1 (212) 555-0144"
        receiptSequenceStart={124}
        onSubmitPledge={onSubmitPledge}
      />,
    )

    // Validation errors when submitting empty donor fields
    await user.click(screen.getByRole('button', { name: 'Issue Pledge & Receipt' }))
    expect(
      screen.getByText('Please enter the donor name for the official receipt.'),
    ).toBeInTheDocument()
    expect(
      screen.getByText('Please enter a valid email address for receipt delivery.'),
    ).toBeInTheDocument()
    await expectNoA11yViolations(container)

    // Switch frequency tab and select a preset gift amount
    await user.click(screen.getByRole('tab', { name: 'Quarterly Partner' }))
    await user.click(screen.getByRole('button', { name: '$100.00' }))
    expect(screen.getByRole('button', { name: '$100.00' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText(/projected annual funding/i)).toBeInTheDocument()

    await user.type(screen.getByLabelText(/Donor full name/i), 'Clara Mendes')
    await user.type(screen.getByLabelText(/Receipt email/i), 'clara@example.org')
    await user.click(screen.getByRole('button', { name: 'Issue Pledge & Receipt' }))

    expect(onSubmitPledge).toHaveBeenCalledWith(
      expect.objectContaining({
        donorName: 'Clara Mendes',
        donorEmail: 'clara@example.org',
        organizationName: 'Ametista Community Fund',
        taxId: '12-3456789',
        frequency: 'quarterly',
        status: 'receipt-issued',
        amount: 100,
      }),
    )

    const emitted = onSubmitPledge.mock.calls[0][0]
    expect(emitted.receiptCode).toMatch(/^NP-\d{4}-000124$/)
    const parsedPayload = JSON.parse(emitted.receiptPayload)
    expect(parsedPayload).toMatchObject({
      receiptCode: emitted.receiptCode,
      donor: 'Clara Mendes',
      taxId: '12-3456789',
      amount: 100,
      status: 'receipt-issued',
    })

    const receiptAlert = screen
      .getByText(`Receipt ${emitted.receiptCode} issued`)
      .closest('[role="status"]')
    expect(receiptAlert).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Share Receipt via WhatsApp/i })).toHaveAttribute(
      'href',
      expect.stringContaining('https://wa.me/12125550144?text='),
    )

    await expectNoA11yViolations(container)
  })

  it('inspects grant milestones and filters donor ledger receipts in GrantComplianceHub', async () => {
    const user = userEvent.setup()

    const { container } = render(
      <GrantComplianceHub grants={sampleGrants} donations={sampleDonations} />,
    )

    expect(screen.getByText('Watershed Restoration Grant')).toBeInTheDocument()
    expect(screen.getByText('Milestones — GR-2026-081')).toBeInTheDocument()
    expect(screen.getByText('Tranche 1 Seedlings Released')).toBeInTheDocument()

    // Inspect second grant's milestones
    const inspectButtons = screen.getAllByRole('button', { name: 'Inspect Milestones' })
    await user.click(inspectButtons[0])
    expect(screen.getByText('Milestones — GR-2026-104')).toBeInTheDocument()
    expect(screen.getByText('Attendance Audit Overdue')).toBeInTheDocument()

    await expectNoA11yViolations(container)

    // Switch to Donor Ledger tab and filter receipts
    await user.click(screen.getByRole('tab', { name: /Donor Ledger/i }))
    expect(screen.getByText('Clara Mendes — NP-2026-000124')).toBeInTheDocument()
    expect(screen.getByText('Lucas Ferreira — NP-2026-000125')).toBeInTheDocument()

    await user.type(screen.getByLabelText('Search donor receipts'), 'Clara')
    expect(screen.getByText('Clara Mendes — NP-2026-000124')).toBeInTheDocument()
    expect(screen.queryByText('Lucas Ferreira — NP-2026-000125')).not.toBeInTheDocument()

    await expectNoA11yViolations(container)
  })
})
