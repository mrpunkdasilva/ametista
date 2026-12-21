import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { EnergyMeterReading } from '../../domains/energy'
import { expectNoA11yViolations } from '../../tests/a11y'
import {
  SmartMeterTelemetryMonitor,
  SolarGenerationOverview,
  UtilityBillingAndCreditsPanel,
  type EnergyInvoiceItem,
} from './index'

const sampleReadings: EnergyMeterReading[] = [
  {
    meterSerial: 'mtr904182',
    consumerUnit: '4021889012',
    timestampIso: '2026-05-20T14:15:00-03:00',
    importedKwh: 184.5,
    exportedKwh: 312.8,
    peakDemandKw: 11.4,
    powerFactor: 0.96,
    status: 'online',
  },
  {
    meterSerial: 'mtr550931',
    consumerUnit: '1190443821',
    timestampIso: '2026-05-20T12:30:00-03:00',
    importedKwh: 642.0,
    exportedKwh: 0,
    peakDemandKw: 31.2,
    powerFactor: 0.82,
    status: 'tamper-alert',
  },
]

const sampleInvoices: EnergyInvoiceItem[] = [
  {
    id: 'inv-1',
    consumerUnit: '4021889012',
    installationName: 'Usina Solar Residencial Campinas',
    billingPeriod: 'May 2026',
    dueDate: '25 May 2026',
    dueDateIso: '2026-05-25',
    serviceType: 'solar-dg',
    tariffFlag: 'green',
    status: 'compensated',
    consumedKwh: 520,
    compensatedKwh: 470,
    amountBrl: 84.5,
    paymentCode: '836200000008450004021889012',
  },
  {
    id: 'inv-2',
    consumerUnit: '8834102205',
    installationName: 'Galpão Logístico Sumaré',
    billingPeriod: 'April 2026',
    dueDate: '18 May 2026',
    dueDateIso: '2026-05-18',
    serviceType: 'grid-electricity',
    tariffFlag: 'red-1',
    status: 'overdue',
    consumedKwh: 1840,
    compensatedKwh: 320,
    amountBrl: 1492.35,
    paymentCode: '836200000149235008834102205',
  },
  {
    id: 'inv-3',
    consumerUnit: '5190823314',
    installationName: 'Hub Recarga EV',
    billingPeriod: 'June 2026',
    dueDate: '28 Jun 2026',
    dueDateIso: '2026-06-28',
    serviceType: 'ev-charging',
    tariffFlag: 'yellow',
    status: 'open',
    consumedKwh: 960,
    compensatedKwh: 180,
    amountBrl: 764.1,
    paymentCode: '836200000076410005190823314',
  },
]

describe('Energy Sections & Domain Integration', () => {
  it('renders SolarGenerationOverview, switches scenarios and tabs, applies guidance, and passes axe-core', async () => {
    const user = userEvent.setup()
    const onApplyRecommendation = vi.fn()
    const onExportSummary = vi.fn()

    const { container } = render(
      <SolarGenerationOverview
        onApplyRecommendation={onApplyRecommendation}
        onExportSummary={onExportSummary}
      />,
    )

    expect(
      screen.getByRole('region', { name: 'Solar Generation & Tariff Overview' }),
    ).toBeInTheDocument()
    expect(screen.getByText('UC 4021.8890-12')).toBeInTheDocument()
    expect(screen.getByRole('meter', { name: 'Direct solar self-consumption' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Red Flag Stress' }))
    expect(screen.getByText('Loaded "Red Flag Stress" simulation preset.')).toBeInTheDocument()
    expect(screen.getByText('Inverter Output Attention Needed')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Apply Load-Shift Plan' }))
    expect(onApplyRecommendation).toHaveBeenCalledWith(
      expect.objectContaining({ tariffFlag: 'red-2', inverterState: 'curtailed' }),
      true,
    )
    expect(screen.getByRole('button', { name: 'Undo Load-Shift Plan' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Undo Load-Shift Plan' }))
    expect(onApplyRecommendation).toHaveBeenLastCalledWith(expect.any(Object), false)

    await user.click(screen.getByRole('tab', { name: 'Tariff Flag Schedule' }))
    expect(screen.getAllByText('Red Flag Tier 2').length).toBeGreaterThanOrEqual(2)

    await user.click(screen.getByRole('tab', { name: 'Utility Services' }))
    expect(screen.getByText('Battery Storage')).toBeInTheDocument()
    expect(screen.getByText('Smart Water')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Reset Simulation' }))
    expect(screen.getByText('Simulation inputs restored to baseline values.')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Export Summary' }))
    expect(onExportSummary).toHaveBeenCalledTimes(1)

    await expectNoA11yViolations(container)
  })

  it('updates SolarGenerationOverview calculations when numeric inputs change', async () => {
    const user = userEvent.setup()
    const { container } = render(<SolarGenerationOverview />)

    const generatedInput = screen.getByLabelText('Generated solar (kWh)')
    await user.clear(generatedInput)
    await user.type(generatedInput, '900')

    expect(screen.getByText('900,0 kWh')).toBeInTheDocument()
    await expectNoA11yViolations(container)
  })

  it('filters smart meters, runs diagnostics, dispatches/cancels field team, and passes axe-core', async () => {
    const user = userEvent.setup()
    const onRunDiagnostic = vi.fn()
    const onDispatchFieldTeam = vi.fn()
    const onCancelDispatch = vi.fn()

    const { container } = render(
      <SmartMeterTelemetryMonitor
        readings={sampleReadings}
        onRunDiagnostic={onRunDiagnostic}
        onDispatchFieldTeam={onDispatchFieldTeam}
        onCancelDispatch={onCancelDispatch}
      />,
    )

    expect(
      screen.getByRole('region', { name: 'Smart Meter Telemetry & Diagnostics' }),
    ).toBeInTheDocument()
    expect(screen.getAllByText(/4021\.8890-12/).length).toBeGreaterThanOrEqual(1)
    expect(
      screen.getByRole('region', { name: 'Recent smart meter telemetry events' }),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Tamper Alert (1)' }))
    expect(
      screen.getAllByRole('heading', { level: 3, name: 'MTR-550931' }).length,
    ).toBeGreaterThanOrEqual(1)
    expect(screen.queryByRole('heading', { level: 3, name: 'MTR-904182' })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Run Remote Ping' }))
    expect(onRunDiagnostic).toHaveBeenCalledWith(
      expect.objectContaining({ meterSerial: 'MTR-550931', status: 'tamper-alert' }),
    )

    await user.click(screen.getByRole('button', { name: 'Dispatch Field Team' }))
    expect(onDispatchFieldTeam).toHaveBeenCalledWith(
      expect.objectContaining({ meterSerial: 'MTR-550931' }),
      expect.stringContaining('Smart Meter Status Notice (Tamper Alert)'),
    )
    expect(screen.getByText('Field Dispatched')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Cancel Dispatch' }))
    expect(onCancelDispatch).toHaveBeenCalledWith(
      expect.objectContaining({ meterSerial: 'MTR-550931' }),
    )

    const searchInput = screen.getByLabelText('Search meter serial or consumer unit')
    await user.type(searchInput, 'NONEXISTENT')
    expect(screen.getByText('No smart meters match this filter')).toBeInTheDocument()
    await expectNoA11yViolations(container)

    await user.click(screen.getByRole('button', { name: 'Clear filters' }))
    expect(
      screen.getAllByRole('heading', { level: 3, name: 'MTR-904182' }).length,
    ).toBeGreaterThanOrEqual(1)

    await expectNoA11yViolations(container)
  })

  it('filters utility invoices, settles and disputes/withdraws review, and passes axe-core', async () => {
    const user = userEvent.setup()
    const onPayInvoice = vi.fn()
    const onDisputeInvoice = vi.fn()
    const onWithdrawDispute = vi.fn()

    const { container } = render(
      <UtilityBillingAndCreditsPanel
        invoices={sampleInvoices}
        onPayInvoice={onPayInvoice}
        onDisputeInvoice={onDisputeInvoice}
        onWithdrawDispute={onWithdrawDispute}
      />,
    )

    expect(
      screen.getByRole('region', { name: 'Utility Billing & Solar Credit Ledger' }),
    ).toBeInTheDocument()
    expect(screen.getByText(/Galpão Logístico Sumaré — April 2026/)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Overdue (1)' }))
    expect(screen.getByText(/Galpão Logístico Sumaré — April 2026/)).toBeInTheDocument()
    expect(screen.queryByText(/Hub Recarga EV — June 2026/)).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'All Invoices (3)' }))

    await user.click(screen.getByRole('button', { name: 'Request review (June 2026)' }))
    expect(onDisputeInvoice).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'inv-3', billingPeriod: 'June 2026' }),
    )
    expect(screen.getByRole('button', { name: 'Withdraw review (June 2026)' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Withdraw review (June 2026)' }))
    expect(onWithdrawDispute).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'inv-3', billingPeriod: 'June 2026' }),
    )

    await user.click(screen.getByRole('button', { name: 'Mark paid (April 2026)' }))
    expect(onPayInvoice).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'inv-2', billingPeriod: 'April 2026' }),
    )

    await expectNoA11yViolations(container)
  })
})
