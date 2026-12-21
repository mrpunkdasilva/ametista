import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import type { CropLotDeliverySummary } from '../../domains/agriculture'
import { Stack, Text } from '../../primitives'
import {
  CooperativeSettlementBoardSection,
  CropCycleOverviewSection,
  GrainWeighbridgeCalculatorSection,
  type CropPlotRecord,
} from './index'

const meta: Meta = {
  title: 'Solutions/Agriculture/Agriculture Suite',
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Agribusiness, crops & cooperatives suite: `CropCycleOverviewSection`, `GrainWeighbridgeCalculatorSection`, and `CooperativeSettlementBoardSection`.',
      },
    },
  },
}

export default meta

type Story = StoryObj

const samplePlots: CropPlotRecord[] = [
  {
    id: 'plot-soy-north',
    plotName: 'Talhão Norte 04 — Soja Intacta',
    farmName: 'Fazenda Boa Vista',
    municipality: 'Sorriso, MT',
    carRegistration: 'mt5107925a1b2c3d4e5f60718293a4b5c6d7e8f90',
    commodity: 'soybean',
    stage: 'harvesting',
    areaHectares: 180,
    estimatedTotalKg: 702_000,
    pricePerBag: 136,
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
    areaHectares: 95,
    estimatedTotalKg: 598_500,
    pricePerBag: 68.5,
    moistureReadingPercent: 17.4,
    lastScoutedAt: 'Yesterday, 16:40',
  },
  {
    id: 'plot-coffee-ridge',
    plotName: 'Encosta Sul 02 — Café Arábica',
    farmName: 'Fazenda Alto da Serra',
    municipality: 'Guaxupé, MG',
    carRegistration: 'mg3127701fedcba9876543210fedcba9876543210',
    commodity: 'coffee',
    stage: 'post-harvest',
    areaHectares: 42,
    estimatedTotalKg: 88_200,
    pricePerBag: 1480,
    moistureReadingPercent: 11.5,
    lastScoutedAt: '2 days ago',
  },
  {
    id: 'plot-wheat-valley',
    plotName: 'Várzea Oeste 07 — Trigo Pão',
    farmName: 'Estância Santa Helena',
    municipality: 'Cascavel, PR',
    carRegistration: 'pr4104808abcdef0123456789abcdef0123456789',
    commodity: 'wheat',
    stage: 'vegetative',
    areaHectares: 110,
    estimatedTotalKg: 363_000,
    pricePerBag: 84,
    moistureReadingPercent: 12.6,
    lastScoutedAt: 'Today, 09:15',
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
    grossWeightKg: 24_500,
    moisturePercent: 18.2,
    impurityPercent: 1.5,
    pricePerBag: 68.5,
  },
  {
    lotCode: 'LOT-2026-308',
    cooperativeName: 'Cooxupé Sul de Minas',
    producerName: 'Fazenda Alto da Serra',
    carRegistration: 'mg3127701fedcba9876543210fedcba9876543210',
    commodity: 'coffee',
    stage: 'post-harvest',
    settlementStatus: 'settled',
    qualityGrade: 'export-a',
    grossWeightKg: 12_000,
    moisturePercent: 11.4,
    impurityPercent: 0.3,
    pricePerBag: 1480,
  },
  {
    lotCode: 'LOT-2026-415',
    cooperativeName: 'Cooperval Agroenergia',
    producerName: 'Usina Vale Verde',
    carRegistration: 'sp354340299887766554433221100ffeeddccbbaa',
    commodity: 'sugarcane',
    stage: 'harvesting',
    settlementStatus: 'pending-grading',
    qualityGrade: 'standard-b',
    grossWeightKg: 48_000,
    moisturePercent: 71.0,
    impurityPercent: 2.0,
    pricePerBag: 158,
  },
]

function FullAgricultureSuiteDemo() {
  const [lots, setLots] = useState<CropLotDeliverySummary[]>(sampleLots)
  const [lastEvent, setLastEvent] = useState<string>('')

  return (
    <Stack space={8}>
      {lastEvent ? (
        <Text variant="caption" role="status" className="text-am-primary">
          {lastEvent}
        </Text>
      ) : null}

      <CropCycleOverviewSection
        plots={samplePlots}
        onSelectPlot={(plot) =>
          setLastEvent(`Selected plot ${plot.plotName} (${plot.municipality}).`)
        }
        onAdvanceStage={(plotId, nextStage) =>
          setLastEvent(`Plot ${plotId} advanced to stage "${nextStage}".`)
        }
      />

      <GrainWeighbridgeCalculatorSection
        onRegisterLot={(summary) => {
          setLots((prev) => {
            const normalized = summary.lotCode.trim().toUpperCase()
            const exists = prev.some((item) => item.lotCode.trim().toUpperCase() === normalized)
            if (exists) {
              return prev.map((item) =>
                item.lotCode.trim().toUpperCase() === normalized ? summary : item,
              )
            }
            return [summary, ...prev]
          })
          setLastEvent(
            `Registered lot ${summary.lotCode.trim().toUpperCase()} into cooperative board.`,
          )
        }}
      />

      <CooperativeSettlementBoardSection
        lots={lots}
        onUpdateSettlementStatus={(lotCode, nextStatus) => {
          setLots((prev) =>
            prev.map((item) =>
              item.lotCode === lotCode ? { ...item, settlementStatus: nextStatus } : item,
            ),
          )
          setLastEvent(`Updated ${lotCode} settlement status to "${nextStatus}".`)
        }}
      />
    </Stack>
  )
}

export const CompleteSuite: Story = {
  name: 'Complete Agriculture Suite',
  render: () => <FullAgricultureSuiteDemo />,
}

export const CropCycleOverview: Story = {
  name: 'CropCycleOverviewSection',
  render: () => <CropCycleOverviewSection plots={samplePlots} />,
}

export const WeighbridgeCalculator: Story = {
  name: 'GrainWeighbridgeCalculatorSection',
  render: () => <GrainWeighbridgeCalculatorSection />,
}

export const CooperativeSettlementBoard: Story = {
  name: 'CooperativeSettlementBoardSection',
  render: () => <CooperativeSettlementBoardSection lots={sampleLots} />,
}
