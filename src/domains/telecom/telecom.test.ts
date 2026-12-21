import { describe, expect, it } from 'vitest'
import {
  buildEsimActivationPayload,
  buildEsimLpaUri,
  buildTelecomInvoiceSummary,
  buildTelecomUsageSummary,
  esimStatusMeta,
  formatDataAllowance,
  formatIccid,
  formatMsisdn,
  formatTelecomAccountNumber,
  formatTelecomCurrency,
  lineStatusMeta,
  normalizeEid,
  TelecomDomain,
  telecomInvoiceStatusMeta,
  telecomPlanCategoryMeta,
} from './index'

describe('TelecomDomain', () => {
  it('exposes complete metadata records with semantic tones and non-color labels', () => {
    expect(telecomPlanCategoryMeta['fiber-broadband'].tone).toBe('success')
    expect(esimStatusMeta.active.tone).toBe('success')
    expect(esimStatusMeta.active.stepOrder).toBe(4)
    expect(esimStatusMeta.revoked.tone).toBe('danger')
    expect(lineStatusMeta.throttled.tone).toBe('warning')
    expect(telecomInvoiceStatusMeta['auto-debit'].tone).toBe('success')
    expect(TelecomDomain.esimStatusMeta).toBe(esimStatusMeta)
  })

  it('formats currency, data allowance, ICCID, EID, MSISDN, and account numbers', () => {
    const fee = formatTelecomCurrency(119.9)
    expect(fee).toContain('R$')
    expect(fee).toContain('119,90')

    expect(formatDataAllowance(0.5)).toBe('512 MB')
    expect(formatDataAllowance(25.5)).toBe('25,5 GB')
    expect(formatDataAllowance(-1)).toBe('Unlimited')

    expect(formatIccid('89550100123456789012')).toBe('8955 0100 1234 5678 9012')
    expect(normalizeEid('8904-9032-0010-0888-2600-0123-4567-89ab')).toBe(
      '890490320010088826000123456789AB',
    )
    expect(formatMsisdn('5511987654321')).toBe('+55 (11) 98765-4321')
    expect(formatMsisdn('11987654321')).toBe('(11) 98765-4321')
    expect(formatTelecomAccountNumber('0098765432')).toBe('ACC-9876-5432')
  })

  it('builds valid LPA URIs and eSIM activation payloads', () => {
    const lpa = buildEsimLpaUri('https://smdp.opala-telecom.example/', 'ACT-9988-XYZ')
    expect(lpa).toBe('LPA:1$smdp.opala-telecom.example$ACT-9988-XYZ')

    const payload = buildEsimActivationPayload({
      subscriberName: 'Ana Clara Souza',
      iccid: '89550100123456789012',
      eid: '890490320010088826000123456789ab',
      smdpAddress: 'smdp.opala-telecom.example',
      activationCode: 'ACT-9988-XYZ',
      msisdn: '5511987654321',
      planName: 'Opala 5G 50GB',
      status: 'pending-download',
    })

    expect(payload.iccidFormatted).toBe('8955 0100 1234 5678 9012')
    expect(payload.eidNormalized).toBe('890490320010088826000123456789AB')
    expect(payload.msisdnFormatted).toBe('+55 (11) 98765-4321')
    expect(payload.lpaUri).toBe('LPA:1$smdp.opala-telecom.example$ACT-9988-XYZ')
    expect(payload.tone).toBe('warning')
    expect(payload.statusLabel).toBe('Awaiting Device Scan')
    expect(payload.accessibleSummary).toContain('Status: Awaiting Device Scan')
  })

  it('builds plan usage summaries with near-limit and over-limit threshold tones', () => {
    const nearLimit = buildTelecomUsageSummary({
      planName: 'Opala 5G 20GB',
      category: 'mobile-postpaid',
      monthlyFee: 89.9,
      dataAllowanceGb: 20,
      dataUsedGb: 17,
      includedMinutes: null,
      esimEnabled: true,
      billingCycleEnd: '2026-12-31',
    })

    expect(nearLimit.remainingDataGb).toBe(3)
    expect(nearLimit.usagePercent).toBe(85)
    expect(nearLimit.isNearLimit).toBe(true)
    expect(nearLimit.isOverLimit).toBe(false)
    expect(nearLimit.tone).toBe('warning')
    expect(nearLimit.monthlyFeeFormatted).toContain('89,90')

    const overLimit = buildTelecomUsageSummary({
      planName: 'Travel Europe 10GB',
      category: 'esim-travel',
      monthlyFee: 149.0,
      dataAllowanceGb: 10,
      dataUsedGb: 11.5,
      includedMinutes: 120,
      esimEnabled: true,
      billingCycleEnd: '2026-12-25',
    })

    expect(overLimit.remainingDataGb).toBe(0)
    expect(overLimit.isOverLimit).toBe(true)
    expect(overLimit.tone).toBe('danger')
  })

  it('builds telecom invoice summaries with subtotal, discounts, and accessible text', () => {
    const invoice = buildTelecomInvoiceSummary({
      invoiceId: 'INV-2026-8841',
      accountNumber: '12345678',
      customerName: 'Opala Studio Ltda',
      dueDate: '2026-12-28',
      basePlanAmount: 199.9,
      roamingCharges: 45.0,
      addOnCharges: 29.9,
      discountAmount: 20.0,
      status: 'overdue',
    })

    expect(invoice.accountNumberFormatted).toBe('ACC-1234-5678')
    expect(invoice.subtotalAmount).toBe(274.8)
    expect(invoice.totalAmount).toBe(254.8)
    expect(invoice.totalFormatted).toContain('254,80')
    expect(invoice.tone).toBe('danger')
    expect(invoice.statusLabel).toBe('Overdue')
    expect(invoice.accessibleSummary).toContain('Invoice INV-2026-8841')
  })
})
