import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import {
  CompanyOpeningTracker,
  FinancialSnapshot,
} from './company-and-financials'
import { MonthlyDocumentDropzone } from './monthly-documents'
import { TaxObligationsCalendar, type TaxObligationItem } from './tax-obligations'

const sampleObligations: TaxObligationItem[] = [
  {
    id: 'das-1',
    taxType: 'DAS',
    title: 'Simples Nacional — DAS',
    competence: '11/2026',
    dueDate: '20/12/2026',
    dueDateTime: '2026-12-20',
    amount: 3480.5,
    status: 'due',
    barcode: '85800000034 8 05000281226 1',
    pixCode: '00020126580014br.gov.bcb.pix0136das-1',
  },
  {
    id: 'inss-1',
    taxType: 'INSS',
    title: 'INSS Patronal',
    competence: '11/2026',
    dueDate: '20/12/2026',
    dueDateTime: '2026-12-20',
    amount: 2190.75,
    status: 'paid',
    barcode: '85850000021 9 07500281226 4',
  },
]

describe('Accounting Section', () => {
  it('renders TaxObligationsCalendar, filters by status, and triggers PDF download and mark as paid', async () => {
    const user = userEvent.setup()
    const onDownloadPdf = vi.fn()
    const onMarkAsPaid = vi.fn()

    const { container } = render(
      <TaxObligationsCalendar
        obligations={sampleObligations}
        monthLabel="December 2026"
        onDownloadPdf={onDownloadPdf}
        onMarkAsPaid={onMarkAsPaid}
      />,
    )

    expect(
      screen.getByRole('region', { name: 'Tax Obligations Calendar' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Simples Nacional — DAS')).toBeInTheDocument()
    expect(screen.getByText('INSS Patronal')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Download PDF for Simples Nacional — DAS' }))
    expect(onDownloadPdf).toHaveBeenCalledWith('das-1')

    await user.click(screen.getByRole('button', { name: 'Mark as paid' }))
    expect(onMarkAsPaid).toHaveBeenCalledWith('das-1')

    await user.click(screen.getByRole('button', { name: /Paid \(1\)/i }))
    expect(screen.queryByText('Simples Nacional — DAS')).not.toBeInTheDocument()
    expect(screen.getByText('INSS Patronal')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Overdue \(0\)/i }))
    expect(screen.getByText('No guides found')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Show all obligations' }))
    expect(screen.getByText('Simples Nacional — DAS')).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('renders MonthlyDocumentDropzone, toggles checklist items, and submits batch', async () => {
    const user = userEvent.setup()
    const onToggleChecklistItem = vi.fn()
    const onSubmitBatch = vi.fn()

    const { container } = render(
      <MonthlyDocumentDropzone
        competence="11/2026"
        checklist={[
          {
            id: 'bank-1',
            category: 'bank-statement',
            label: 'Corporate bank statements',
            completed: true,
            required: true,
          },
          {
            id: 'timesheet-1',
            category: 'timesheet',
            label: 'Employee timesheet',
            completed: false,
            required: true,
          },
        ]}
        onToggleChecklistItem={onToggleChecklistItem}
        timelineItems={[
          {
            id: 't1',
            title: 'Document upload',
            timestamp: 'Dec 03',
            status: 'completed',
          },
          {
            id: 't2',
            title: 'Reconciliation',
            timestamp: 'Dec 05',
            status: 'current',
          },
        ]}
        onSubmitBatch={onSubmitBatch}
      />,
    )

    expect(screen.getByText('1 of 2 items completed')).toBeInTheDocument()
    expect(screen.getByText('Accounting Close Timeline')).toBeInTheDocument()

    await user.click(screen.getByRole('checkbox', { name: /Employee timesheet/i }))
    expect(onToggleChecklistItem).toHaveBeenCalledWith('timesheet-1', true)

    await user.click(screen.getByRole('button', { name: 'Submit monthly batch' }))
    expect(onSubmitBatch).toHaveBeenCalledTimes(1)

    await expectNoA11yViolations(container)
  })

  it('renders CompanyOpeningTracker and FinancialSnapshot without accessibility violations', async () => {
    const { container } = render(
      <>
        <CompanyOpeningTracker
          processType="cnpj-opening"
          entityName="Ametista Tech Ltda."
          protocolNumber="JUCESP-2026-88412"
          estimatedCompletion="Dec 22, 2026"
          currentStep={1}
          steps={[
            { id: 's1', title: 'Viability', description: 'Approved' },
            { id: 's2', title: 'CNPJ', description: 'In review' },
            { id: 's3', title: 'Permit', description: 'Pending' },
          ]}
          statusNote="Awaiting federal registration."
        />
        <FinancialSnapshot
          periodLabel="11/2026"
          metrics={[
            { id: 'rev', label: 'Revenue', value: 'R$ 142.500,00', trend: 'up', change: '+12%' },
            { id: 'exp', label: 'Expenses', value: 'R$ 78.200,00', trend: 'down', change: '-3%' },
            { id: 'tax', label: 'Taxes', value: 'R$ 16.890,00', trend: 'neutral', change: '11.8%' },
          ]}
          chartData={[
            { label: 'Oct', value: 131000 },
            { label: 'Nov', value: 142500 },
          ]}
          chartSeries={[
            { id: 'revenue', label: 'Revenue', values: [131000, 142500] },
            { id: 'expenses', label: 'Expenses', values: [80700, 78200] },
            { id: 'taxes', label: 'Taxes', values: [15600, 16890] },
          ]}
        />
      </>,
    )

    expect(screen.getByText('Ametista Tech Ltda.')).toBeInTheDocument()
    expect(screen.getByText('Protocol: JUCESP-2026-88412')).toBeInTheDocument()
    expect(screen.getByText('Revenue vs. Expenses vs. Taxes')).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })
})
