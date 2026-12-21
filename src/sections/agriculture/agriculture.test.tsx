import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import {
  AgricultureDomain,
  calculateNetGrainWeight,
  formatAgricultureCurrency,
  formatCarRegistration,
  formatYieldRate,
  type CropLotDeliverySummary,
} from '../../domains/agriculture'
import { expectNoA11yViolations } from '../../tests/a11y'
import {
  CooperativeSettlementBoardSection,
  CropCycleOverviewSection,
  GrainWeighbridgeCalculatorSection,
  type CropPlotRecord,
} from './index'

const samplePlots: CropPlotRecord[] = [
  {
    id: 'plot-soy-north',
    plotName: 'Talhão Norte 04 — Soja Intacta',
    farmName: 'Fazenda Boa Vista',
    municipality: 'Sorriso, MT',
    carRegistration: 'mt5107925a1b2c3d4e5f60718293a4b5c6d7e8f90',
    commodity: 'soybean',
    stage: 'harvesting',
    areaHectares: 100,
    estimatedTotalKg: 360_000,
    pricePerBag: 135,
    moistureReadingPercent: 13.8,
    lastScoutedAt: 'Today, 07:30',
  },
  {
    id: 'plot-corn-east',
    plotName: 'Talhão Leste 12 — Milho Safrinha',
    farmName: 'Sítio Primavera',
    municipality: 'Campo Mourão, PR',
    carRegistration: 'pr41152000123456789abcdef0123456789abcdef',
    commodity: 'corn',
    stage: 'flowering',
    areaHectares: 50,
    estimatedTotalKg: 300_000,
    pricePerBag: 70,
    moistureReadingPercent: 17.4,
    lastScoutedAt: 'Yesterday, 16:40',
  },
]

const sampleLots: CropLotDeliverySummary[] = [
  {
    lotCode: 'LOT-2026-104',
    cooperativeName: 'Coamo Agroindustrial',
    producerName: 'Fazenda Boa Vista',
    carRegistration: 'pr41152000123456789abcdef0123456789abcdef',
    commodity: 'soybean',
    stage: 'post-harvest',
    settlementStatus: 'approved',
    qualityGrade: 'export-a',
    grossWeightKg: 30_000,
    moisturePercent: 13.5,
    impurityPercent: 0.5,
    pricePerBag: 136,
  },
  {
    lotCode: 'LOT-2026-219',
    cooperativeName: 'Cooperativa Agrícola Centro-Oeste',
    producerName: 'Sítio Primavera',
    carRegistration: 'mt5107925a1b2c3d4e5f60718293a4b5c6d7e8f90',
    commodity: 'corn',
    stage: 'harvesting',
    settlementStatus: 'moisture-adjustment',
    qualityGrade: 'standard-b',
    grossWeightKg: 10_000,
    moisturePercent: 18.3,
    impurityPercent: 1,
    pricePerBag: 68.5,
  },
]

describe('Agriculture UI Sections', () => {
  it('filters plots, inspects timeline, advances crop stage, and passes axe-core in CropCycleOverviewSection', async () => {
    const user = userEvent.setup()
    const onSelectPlot = vi.fn()
    const onAdvanceStage = vi.fn()

    const { container } = render(
      <CropCycleOverviewSection
        plots={samplePlots}
        onSelectPlot={onSelectPlot}
        onAdvanceStage={onAdvanceStage}
      />,
    )

    expect(screen.getByRole('region', { name: 'Crop Cycle & Field Phenology' })).toBeInTheDocument()
    expect(screen.getByText('150 ha')).toBeInTheDocument()
    expect(screen.getByText('73.33 bags/ha')).toBeInTheDocument()
    expect(screen.getByText('CAR: MT-5107925-A1B2C3D4E5F60718293A4B5C6D7E8F90')).toBeInTheDocument()

    // Filter to an empty stage and recover via EmptyState button
    await user.click(screen.getByRole('button', { name: 'Soil preparation' }))
    expect(screen.getByText('No plots in this phenology stage')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Show all stages' }))
    expect(screen.getAllByText('Talhão Norte 04 — Soja Intacta').length).toBeGreaterThanOrEqual(1)
    expect(screen.getByText('Talhão Leste 12 — Milho Safrinha')).toBeInTheDocument()

    // Inspect second plot and advance its stage from flowering -> harvesting
    const inspectButtons = screen.getAllByRole('button', { name: 'Inspect cycle' })
    await user.click(inspectButtons[0])
    expect(onSelectPlot).toHaveBeenCalledWith(samplePlots[1])

    const advanceButtons = screen.getAllByRole('button', { name: 'Advance stage' })
    await user.click(advanceButtons[1])
    expect(onAdvanceStage).toHaveBeenCalledWith('plot-corn-east', 'harvesting')
    expect(
      screen.getByText('Talhão Leste 12 — Milho Safrinha advanced to Harvesting.'),
    ).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('computes net grain weight, switches presets and tabs, registers lots, and passes axe-core in GrainWeighbridgeCalculatorSection', async () => {
    const user = userEvent.setup()
    const onRegisterLot = vi.fn()

    const { container } = render(
      <GrainWeighbridgeCalculatorSection onRegisterLot={onRegisterLot} />,
    )

    expect(
      screen.getByRole('region', { name: 'Weighbridge & Silo Intake Calculator' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Moisture within storage threshold')).toBeInTheDocument()

    // Switch to Humid Corn Lot preset -> triggers excess moisture alert
    await user.click(screen.getByRole('button', { name: 'Humid Corn Lot' }))
    expect(screen.getByText(/Excess moisture \(\+4\.2% above 14% ceiling\)/i)).toBeInTheDocument()

    // Override numeric readings to match deterministic domain math
    const grossInput = screen.getByLabelText('Gross weight (kg)')
    const moistureInput = screen.getByLabelText('Moisture (%)')
    const impurityInput = screen.getByLabelText('Impurity (%)')

    await user.clear(grossInput)
    await user.type(grossInput, '10000')
    await user.clear(moistureInput)
    await user.type(moistureInput, '18.3')
    await user.clear(impurityInput)
    await user.type(impurityInput, '1')

    expect(screen.getByText('9,405 kg')).toBeInTheDocument()

    // Switch to Traceability JSON tab and verify payload
    await user.click(screen.getByRole('tab', { name: 'Traceability JSON' }))
    expect(screen.getByText(/"lotCode":"LOT-2026-219"/)).toBeInTheDocument()
    expect(screen.getByText(/"netWeightKg":9405/)).toBeInTheDocument()

    // Register lot intake
    await user.click(screen.getByRole('button', { name: 'Register lot intake' }))
    expect(onRegisterLot).toHaveBeenCalledTimes(1)
    expect(onRegisterLot).toHaveBeenCalledWith(
      expect.objectContaining({
        lotCode: 'LOT-2026-219',
        grossWeightKg: 10000,
        moisturePercent: 18.3,
        impurityPercent: 1,
      }),
      expect.stringContaining('"netWeightKg":9405'),
    )

    await expectNoA11yViolations(container)
  })

  it('filters cooperative lots, handles status transitions, recovers from empty search, and passes axe-core in CooperativeSettlementBoardSection', async () => {
    const user = userEvent.setup()
    const onUpdateSettlementStatus = vi.fn()

    const { container } = render(
      <CooperativeSettlementBoardSection
        lots={sampleLots}
        onUpdateSettlementStatus={onUpdateSettlementStatus}
      />,
    )

    expect(
      screen.getByRole('region', { name: 'Cooperative Silo Intake & Settlement Board' }),
    ).toBeInTheDocument()
    expect(screen.getByText('LOT-2026-104 — Fazenda Boa Vista')).toBeInTheDocument()
    expect(screen.getByText('LOT-2026-219 — Sítio Primavera')).toBeInTheDocument()

    // Filter by commodity
    await user.click(screen.getByRole('button', { name: 'Corn' }))
    expect(screen.queryByText('LOT-2026-104 — Fazenda Boa Vista')).not.toBeInTheDocument()
    expect(screen.getByText('LOT-2026-219 — Sítio Primavera')).toBeInTheDocument()

    // Approve intake on the corn lot
    await user.click(screen.getByRole('button', { name: 'Approve intake' }))
    expect(onUpdateSettlementStatus).toHaveBeenCalledWith('LOT-2026-219', 'approved')
    expect(screen.getByText('Lot LOT-2026-219 updated to Approved for intake.')).toBeInTheDocument()

    // Reset commodity filter and test search empty state recovery
    await user.click(screen.getByRole('button', { name: 'All commodities' }))
    await user.type(screen.getByLabelText('Search cooperative lots'), 'NON-EXISTENT-LOT')
    expect(screen.getByText('No cooperative lots match the active filters')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Clear filters' }))
    expect(screen.getByText('LOT-2026-104 — Fazenda Boa Vista')).toBeInTheDocument()
    expect(screen.getByText('LOT-2026-219 — Sítio Primavera')).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('integrates AgricultureDomain formatters and calculations accurately', () => {
    expect(AgricultureDomain.cropCycleStageMeta.harvesting.tone).toBe('success')
    expect(formatCarRegistration('mt5107925a1b2c3d4e5f60718293a4b5c6d7e8f90')).toBe(
      'MT-5107925-A1B2C3D4E5F60718293A4B5C6D7E8F90',
    )
    expect(formatYieldRate(360_000, 100, 60)).toBe('60.0 bags/ha')
    expect(calculateNetGrainWeight(10_000, 18.3, 14, 1).netWeightKg).toBe(9405)
    expect(formatAgricultureCurrency(135)).toContain('135,00')
  })
})
