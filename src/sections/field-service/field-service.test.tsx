import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import {
  calculateQuoteTotal,
  FieldServiceDomain,
  formatFieldServiceCurrency,
  normalizeCpfDigits,
} from '../../domains/field-service'
import { expectNoA11yViolations } from '../../tests/a11y'
import {
  RepairBenchTimeline,
  TechnicianDispatchBoard,
  TicketIntakeForm,
  type DispatchVisit,
  type RepairOrderRecord,
} from './index'

const sampleOrders: RepairOrderRecord[] = [
  {
    osNumber: 'OS-2026-1042',
    cpfDigits: '12345678909',
    customerName: 'Lucas Ferreira',
    equipmentLabel: 'MacBook Pro 14 M3',
    serialNumber: 'C02YM123JGH5',
    stage: 'awaiting-approval',
    technicianName: 'Rafael Mendes',
    timeline: [
      {
        id: 't1',
        title: 'Equipment received at bench',
        timestamp: '10/06/2026 09:15',
        status: 'completed',
      },
      {
        id: 't2',
        title: 'Awaiting quote approval',
        timestamp: '10/06/2026 15:00',
        status: 'current',
      },
    ],
    quoteItems: [
      {
        id: 'q1',
        description: 'OEM Cooling Fan Assembly',
        kind: 'part',
        quantity: 1,
        unitPrice: 320,
      },
      {
        id: 'q2',
        description: 'Thermal service & calibration',
        kind: 'labor',
        quantity: 1,
        unitPrice: 240,
      },
    ],
    quoteDecision: 'pending',
  },
  {
    osNumber: 'OS-2026-0988',
    cpfDigits: '98765432100',
    customerName: 'Mariana Costa',
    equipmentLabel: 'Split Inverter HVAC 18000 BTU',
    serialNumber: 'HV-883920-BR',
    stage: 'completed',
    technicianName: 'Bruno Alves',
    timeline: [
      {
        id: 'c1',
        title: 'Capacitor replaced & pressure tested',
        timestamp: '08/06/2026 16:45',
        status: 'completed',
      },
    ],
    quoteItems: [
      {
        id: 'qc1',
        description: 'Dual Run Capacitor',
        kind: 'part',
        quantity: 1,
        unitPrice: 145,
      },
    ],
    quoteDecision: 'approved',
    warranty: {
      certificateCode: 'WAR-2026-0988',
      issuedAt: '08/06/2026',
      validUntil: '08/12/2026',
      coverageMonths: 6,
      terms: 'Covers replaced capacitor and technical labor.',
    },
  },
]

const sampleVisits: DispatchVisit[] = [
  {
    id: 'v-1',
    osNumber: 'OS-2026-2011',
    technicianId: 'tech-1',
    technicianName: 'Bruno Alves',
    neighborhood: 'Pinheiros',
    address: 'Rua dos Pinheiros, 840',
    timeWindow: '08:00 - 10:00',
    customerName: 'Carla Nogueira',
    equipmentLabel: 'Solar Inverter 5kW',
    status: 'scheduled',
  },
  {
    id: 'v-2',
    osNumber: 'OS-2026-2019',
    technicianId: 'tech-2',
    technicianName: 'Rafael Mendes',
    neighborhood: 'Moema',
    address: 'Av. Ibirapuera, 2100',
    timeWindow: '14:00 - 16:00',
    customerName: 'Fernanda Rocha',
    equipmentLabel: 'Enterprise Fiber ONT',
    status: 'on-site',
  },
]

describe('Field Service Section & Domain', () => {
  it('submits a field visit ticket with SymptomSelector and FileUpload in TicketIntakeForm', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()

    const { container } = render(<TicketIntakeForm onSubmit={onSubmit} />)

    await user.click(screen.getByRole('button', { name: /HVAC/i }))
    expect(screen.getByRole('button', { name: 'Not cooling properly' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Not cooling properly' }))
    await user.type(screen.getByLabelText(/Serial number/i), 'HV-9012')
    await user.type(screen.getByLabelText(/Customer full name/i), 'Lucas Ferreira')
    await user.type(screen.getByLabelText(/Contact phone/i), '11999998888')
    await user.type(screen.getByLabelText(/Fault description/i), 'Warm air from indoor unit')

    const fileInput = screen.getByLabelText(/Photos or video of the issue/i)
    const testPhoto = new File(['image-bytes'], 'hvac-unit.png', { type: 'image/png' })
    fireEvent.change(fileInput, { target: { files: [testPhoto] } })
    expect(screen.getByText('hvac-unit.png')).toBeInTheDocument()

    await user.click(screen.getByRole('radio', { name: /Schedule field visit/i }))
    await user.type(screen.getByLabelText(/Service address/i), 'Rua Augusta, 500 - Consolacao')
    await user.click(screen.getByRole('button', { name: '14:00 - 16:00' }))

    await user.click(screen.getByRole('button', { name: /Submit service ticket/i }))

    expect(onSubmit).toHaveBeenCalledTimes(1)
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        category: 'hvac',
        symptoms: ['hvac-cooling'],
        serialNumber: 'HV-9012',
        fulfillmentMode: 'field-visit',
        timeWindow: '14:00 - 16:00',
        address: 'Rua Augusta, 500 - Consolacao',
        customerName: 'Lucas Ferreira',
      }),
    )
    expect(screen.getByText('Service ticket opened')).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('tracks repair order by OS + CPF, approves quote, and displays digital warranty certificate', async () => {
    const user = userEvent.setup()
    const onApproveQuote = vi.fn()
    const onDownloadWarranty = vi.fn()

    const { container } = render(
      <RepairBenchTimeline
        orders={sampleOrders}
        onApproveQuote={onApproveQuote}
        onDownloadWarranty={onDownloadWarranty}
      />,
    )

    await user.type(screen.getByLabelText(/OS Number/i), 'OS-2026-1042')
    await user.type(screen.getByLabelText(/Customer CPF/i), '12345678909')
    await user.click(screen.getByRole('button', { name: /Track order/i }))

    expect(screen.getByText(/MacBook Pro 14 M3/i)).toBeInTheDocument()
    expect(screen.getByText('Equipment received at bench')).toBeInTheDocument()
    expect(screen.getByText('OEM Cooling Fan Assembly')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Approve quote/i }))
    expect(onApproveQuote).toHaveBeenCalledWith('OS-2026-1042')
    expect(screen.getByText('Approved')).toBeInTheDocument()

    await user.clear(screen.getByLabelText(/OS Number/i))
    await user.type(screen.getByLabelText(/OS Number/i), 'OS-2026-0988')
    await user.clear(screen.getByLabelText(/Customer CPF/i))
    await user.type(screen.getByLabelText(/Customer CPF/i), '98765432100')
    await user.click(screen.getByRole('button', { name: /Track order/i }))

    expect(screen.getByText('Digital Warranty Certificate')).toBeInTheDocument()
    expect(screen.getByText('WAR-2026-0988')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Download certificate/i }))
    expect(onDownloadWarranty).toHaveBeenCalledWith(
      expect.objectContaining({ osNumber: 'OS-2026-0988' }),
    )

    await expectNoA11yViolations(container)
  })

  it('advances dispatch status and completes visit with checklist, photo, and client signature', async () => {
    const user = userEvent.setup()
    const onStatusChange = vi.fn()
    const onCompleteVisit = vi.fn()

    const { container } = render(
      <TechnicianDispatchBoard
        dateLabel="June 15, 2026"
        visits={sampleVisits}
        onStatusChange={onStatusChange}
        onCompleteVisit={onCompleteVisit}
      />,
    )

    expect(screen.getByText('OS-2026-2011')).toBeInTheDocument()
    expect(screen.getByText('OS-2026-2019')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Start route' }))
    expect(onStatusChange).toHaveBeenCalledWith('v-1', 'en-route')

    await user.click(screen.getByRole('button', { name: 'Complete visit' }))
    expect(screen.getByText('Closing Checklist')).toBeInTheDocument()

    await user.click(screen.getByLabelText(/Equipment serial & condition verified/i))
    await user.click(screen.getByLabelText(/Full operation tested with client/i))
    await user.click(screen.getByLabelText(/Work area cleaned and secured/i))

    const photoInput = screen.getByLabelText(/Completion photo evidence/i)
    const afterPhoto = new File(['after-bytes'], 'after-service.jpg', { type: 'image/jpeg' })
    fireEvent.change(photoInput, { target: { files: [afterPhoto] } })

    await user.type(screen.getByLabelText(/Client signature/i), 'Fernanda Rocha')
    await user.click(screen.getByRole('button', { name: /Confirm completion/i }))

    expect(onCompleteVisit).toHaveBeenCalledWith(
      'v-2',
      expect.objectContaining({
        verifiedEquipment: true,
        testedOperation: true,
        cleanedArea: true,
        clientSignature: 'Fernanda Rocha',
      }),
    )
    expect(screen.getByText('Visit closed')).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('exposes FieldServiceDomain metadata and formatting helpers', () => {
    expect(FieldServiceDomain.equipmentCategoryMeta.solar.label).toBe('Solar')
    expect(FieldServiceDomain.dispatchStatusMeta['en-route'].nextStatus).toBe('on-site')
    expect(FieldServiceDomain.benchStageMeta.completed.tone).toBe('success')
    expect(normalizeCpfDigits('123.456.789-09')).toBe('12345678909')
    expect(
      calculateQuoteTotal([
        { id: '1', description: 'Part', kind: 'part', quantity: 2, unitPrice: 100 },
        { id: '2', description: 'Labor', kind: 'labor', quantity: 1, unitPrice: 150 },
      ]),
    ).toBe(350)
    expect(formatFieldServiceCurrency(350)).toContain('350.00')
  })
})
