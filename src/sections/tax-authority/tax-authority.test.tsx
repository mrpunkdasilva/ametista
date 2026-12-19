import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { DarfCarneLeaoCalculator } from './darf-carne-leao'
import { IrpfStatusTracker } from './irpf-status-tracker'
import {
  MalhaFinaAndCndPanel,
  type FederalCndCertificate,
  type MalhaFinaDiscrepancyItem,
} from './malha-fina-cnd'

const sampleDiscrepancies: MalhaFinaDiscrepancyItem[] = [
  {
    id: 'disc-1',
    title: 'Medical receipt divergence (DMED)',
    description: 'Mismatch between declared and clinic-reported values.',
    source: 'DMED',
    severity: 'high',
    discrepancyAmount: 750,
    resolved: false,
  },
  {
    id: 'disc-2',
    title: 'Bank yield confirmed',
    source: 'e-Financeira',
    severity: 'low',
    resolved: true,
  },
]

const sampleCnd: FederalCndCertificate = {
  status: 'negative',
  certificateNumber: '2026.0049.8821-74',
  taxpayerName: 'Mariana Costa Engenharia Ltda',
  taxpayerDocument: '12.345.678/0001-90',
  issuedAt: '18 May 2026, 09:42',
  issuedDateTime: '2026-05-18T09:42:00',
  validUntil: '14 November 2026',
  validUntilDateTime: '2026-11-14',
  verificationCode: 'A9F4.881C.2026.RFB7.9912',
}

describe('Tax Authority Section', () => {
  it('renders IrpfStatusTracker with timeline stages, refund batch, copyable receipt, and passes axe-core', async () => {
    const user = userEvent.setup()
    const onDownloadReceipt = vi.fn()
    const onStartRectification = vi.fn()

    const { container } = render(
      <IrpfStatusTracker
        declarationType="IRPF"
        exerciseYear="2026 / 2025"
        taxpayerName="Mariana Almeida Costa"
        taxpayerDocument="***.482.910-**"
        currentStage="malha-fina"
        receiptNumber="94.18.2204.9910-44"
        transmittedAt="24 Mar 2026, 14:15"
        transmittedDateTime="2026-03-24T14:15:00"
        refundBatch="2nd Batch — 2026"
        refundAmount={4280.45}
        onDownloadReceipt={onDownloadReceipt}
        onStartRectification={onStartRectification}
      />,
    )

    expect(
      screen.getByRole('region', { name: 'IRPF / IRPJ Return Status' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Return held in Malha Fina')).toBeInTheDocument()
    expect(screen.getByText('94.18.2204.9910-44')).toBeInTheDocument()
    expect(screen.getByText('2nd Batch — 2026')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Copy receipt' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Download receipt' }))
    expect(onDownloadReceipt).toHaveBeenCalledTimes(1)

    await user.click(screen.getByRole('button', { name: 'File rectification' }))
    expect(onStartRectification).toHaveBeenCalledTimes(1)

    await expectNoA11yViolations(container)
  })

  it('renders DarfCarneLeaoCalculator, switches regimes, calculates overdue SELIC/fine, and issues DARF', async () => {
    const user = userEvent.setup()
    const onGenerateDarf = vi.fn()

    const { container } = render(
      <DarfCarneLeaoCalculator
        defaultGrossIncome={10000}
        defaultDeductions={2000}
        defaultDaysOverdue={0}
        onGenerateDarf={onGenerateDarf}
      />,
    )

    expect(
      screen.getByRole('region', { name: 'DARF & Carnê-Leão Calculator' }),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Capital Gains (GCAP)' }))
    expect(screen.getByText('Code 4600')).toBeInTheDocument()

    const daysInput = screen.getByLabelText('Days overdue')
    await user.clear(daysInput)
    await user.type(daysInput, '15')
    expect(screen.getByText('Overdue DARF simulation active')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Issue DARF' }))
    expect(onGenerateDarf).toHaveBeenCalledTimes(1)
    expect(onGenerateDarf.mock.calls[0][0].regime).toBe('gcap')
    expect(onGenerateDarf.mock.calls[0][0].calculation.fineAmount).toBeGreaterThan(0)

    await expectNoA11yViolations(container)
  })

  it('renders MalhaFinaAndCndPanel, toggles discrepancies, triggers CND actions, and passes axe-core', async () => {
    const user = userEvent.setup()
    const onToggleDiscrepancy = vi.fn()
    const onSubmitDefense = vi.fn()
    const onIssueCnd = vi.fn()
    const onDownloadCnd = vi.fn()

    const { container } = render(
      <MalhaFinaAndCndPanel
        discrepancies={sampleDiscrepancies}
        onToggleDiscrepancy={onToggleDiscrepancy}
        onSubmitDefense={onSubmitDefense}
        cndCertificate={sampleCnd}
        onIssueCnd={onIssueCnd}
        onDownloadCnd={onDownloadCnd}
      />,
    )

    expect(
      screen.getByRole('region', { name: 'Malha Fina & Federal CND' }),
    ).toBeInTheDocument()
    expect(screen.getByText('1 of 2 discrepancies addressed')).toBeInTheDocument()
    expect(screen.getByText('A9F4.881C.2026.RFB7.9912')).toBeInTheDocument()

    const checkbox = screen.getByRole('checkbox', {
      name: /Medical receipt divergence \(DMED\)/i,
    })
    await user.click(checkbox)
    expect(onToggleDiscrepancy).toHaveBeenCalledWith('disc-1', true)

    await user.click(screen.getByRole('button', { name: 'Submit supporting docs' }))
    expect(onSubmitDefense).toHaveBeenCalledTimes(1)

    await user.click(screen.getByRole('button', { name: 'Issue / Refresh CND' }))
    expect(onIssueCnd).toHaveBeenCalledTimes(1)

    await user.click(screen.getByRole('button', { name: 'Download CND PDF' }))
    expect(onDownloadCnd).toHaveBeenCalledTimes(1)

    await expectNoA11yViolations(container)
  })
})
