import { describe, expect, it } from 'vitest'
import {
  buildCampaignImpactSummary,
  buildDonationReceiptPayload,
  buildDonorOutreachUrl,
  calculateCampaignProgress,
  campaignStatusMeta,
  donationFrequencyMeta,
  donationStatusMeta,
  formatCharityTaxId,
  formatDonorReceiptCode,
  formatNonprofitCurrency,
  grantComplianceMeta,
  impactCauseMeta,
  NonprofitDomain,
} from './index'

describe('NonprofitDomain', () => {
  it('exposes nonprofit, donation, and impact metadata with semantic tones', () => {
    expect(NonprofitDomain.id).toBe('nonprofit')
    expect(donationFrequencyMeta.monthly.tone).toBe('success')
    expect(donationFrequencyMeta.quarterly.intervalMonths).toBe(3)
    expect(donationStatusMeta['receipt-issued'].tone).toBe('success')
    expect(donationStatusMeta.failed.tone).toBe('danger')
    expect(impactCauseMeta['emergency-aid'].tone).toBe('danger')
    expect(campaignStatusMeta.active.tone).toBe('primary')
    expect(grantComplianceMeta['at-risk'].tone).toBe('danger')
  })

  it('formats currency, charity tax IDs, and donor receipt codes', () => {
    expect(formatNonprofitCurrency(1250)).toBe('$1,250.00')
    expect(formatCharityTaxId('123456789', 'ein')).toBe('12-3456789')
    expect(formatCharityTaxId('12345678000199', 'cnpj')).toBe('12.345.678/0001-99')
    expect(formatCharityTaxId('invalid', 'ein')).toBe('invalid')
    expect(formatDonorReceiptCode('np', 2026, 124)).toBe('NP-2026-000124')
  })

  it('calculates campaign funding progress and remaining targets', () => {
    expect(calculateCampaignProgress(7500, 10000)).toEqual({
      raisedAmount: 7500,
      goalAmount: 10000,
      percentFunded: 75,
      remainingAmount: 2500,
      isGoalReached: false,
    })

    expect(calculateCampaignProgress(12000, 10000)).toEqual({
      raisedAmount: 12000,
      goalAmount: 10000,
      percentFunded: 120,
      remainingAmount: 0,
      isGoalReached: true,
    })

    expect(calculateCampaignProgress(500, 0)).toEqual({
      raisedAmount: 500,
      goalAmount: 0,
      percentFunded: 0,
      remainingAmount: 0,
      isGoalReached: false,
    })
  })

  it('builds structured receipt payloads, impact summaries, and outreach URLs', () => {
    const receiptPayload = JSON.parse(
      buildDonationReceiptPayload({
        receiptCode: 'np-2026-000124',
        donorName: 'Clara Mendes',
        organizationName: 'Ametista Community Fund',
        taxId: '987654321',
        taxIdScheme: 'ein',
        cause: 'education',
        frequency: 'monthly',
        status: 'receipt-issued',
        amount: 150,
        donatedAt: '2026-12-19',
      }),
    )

    expect(receiptPayload).toEqual({
      receiptCode: 'NP-2026-000124',
      donor: 'Clara Mendes',
      organization: 'Ametista Community Fund',
      taxId: '98-7654321',
      cause: 'education',
      causeLabel: 'Education & Youth',
      frequency: 'monthly',
      status: 'receipt-issued',
      amount: 150,
      donatedAt: '2026-12-19',
    })

    const impactSummary = buildCampaignImpactSummary({
      campaignTitle: 'Winter Learning Kits',
      organizationName: 'Ametista Community Fund',
      cause: 'education',
      status: 'active',
      raisedAmount: 8500,
      goalAmount: 10000,
      donorCount: 142,
      beneficiariesReached: 420,
    })

    expect(impactSummary).toContain('Campaign: Winter Learning Kits (Ametista Community Fund)')
    expect(impactSummary).toContain('Cause: Education & Youth | Status: Active Fundraising')
    expect(impactSummary).toContain('Funding: $8,500.00 raised of $10,000.00 (85%)')
    expect(impactSummary).toContain('Community: 142 donors | 420 beneficiaries reached')

    expect(buildDonorOutreachUrl('+1 (212) 555-0144', 'Thank you for your gift')).toBe(
      'https://wa.me/12125550144?text=Thank%20you%20for%20your%20gift',
    )
  })
})
