import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import type { EnergyMeterReading } from '../../domains/energy'
import { Stack, Text } from '../../primitives'
import {
  SmartMeterTelemetryMonitor,
  SolarGenerationOverview,
  UtilityBillingAndCreditsPanel,
  type EnergyInvoiceItem,
} from './index'

const meta: Meta = {
  title: 'Solutions/Energy/Energy Suite',
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Solar Energy, Utilities & Smart Metering suite: `SolarGenerationOverview`, `SmartMeterTelemetryMonitor`, and `UtilityBillingAndCreditsPanel`.',
      },
    },
  },
}

export default meta

type Story = StoryObj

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
    meterSerial: 'mtr772019',
    consumerUnit: '8834102205',
    timestampIso: '2026-05-20T14:00:00-03:00',
    importedKwh: 520.2,
    exportedKwh: 110.4,
    peakDemandKw: 24.8,
    powerFactor: 0.89,
    status: 'degraded',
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
  {
    meterSerial: 'mtr331408',
    consumerUnit: '6602914470',
    timestampIso: '2026-05-19T23:45:00-03:00',
    importedKwh: 95.4,
    exportedKwh: 42.1,
    peakDemandKw: 6.75,
    powerFactor: 0.94,
    status: 'offline',
  },
  {
    meterSerial: 'mtr204881',
    consumerUnit: '5190823314',
    timestampIso: '2026-05-20T11:00:00-03:00',
    importedKwh: 210.0,
    exportedKwh: 145.6,
    peakDemandKw: 14.2,
    powerFactor: 0.93,
    status: 'maintenance',
  },
]

const sampleInvoices: EnergyInvoiceItem[] = [
  {
    id: 'inv-may-2026',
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
    paymentCode: '83620000000845000402188901220260525',
  },
  {
    id: 'inv-apr-2026',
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
    paymentCode: '83620000014923500883410220520260518',
  },
  {
    id: 'inv-ev-2026',
    consumerUnit: '5190823314',
    installationName: 'Hub Recarga Frota EV',
    billingPeriod: 'May 2026',
    dueDate: '28 May 2026',
    dueDateIso: '2026-05-28',
    serviceType: 'ev-charging',
    tariffFlag: 'yellow',
    status: 'open',
    consumedKwh: 960,
    compensatedKwh: 180,
    amountBrl: 764.1,
    paymentCode: '83620000007641000519082331420260528',
  },
  {
    id: 'inv-mar-2026',
    consumerUnit: '4021889012',
    installationName: 'Usina Solar Residencial Campinas',
    billingPeriod: 'March 2026',
    dueDate: '25 Mar 2026',
    dueDateIso: '2026-03-25',
    serviceType: 'battery-storage',
    tariffFlag: 'green',
    status: 'paid',
    consumedKwh: 480,
    compensatedKwh: 410,
    amountBrl: 92.8,
    paymentCode: '83620000000928000402188901220260325',
  },
]

function CompleteEnergySuiteDemo() {
  const [eventLog, setEventLog] = useState<string>('')

  return (
    <Stack space={8}>
      {eventLog ? (
        <Text variant="caption" className="font-medium text-am-primary" role="status">
          {eventLog}
        </Text>
      ) : null}

      <SolarGenerationOverview
        onApplyRecommendation={(_, active) =>
          setEventLog(
            active
              ? 'Applied smart midday load-shift plan.'
              : 'Reverted smart midday load-shift plan.',
          )
        }
        onExportSummary={(summary) =>
          setEventLog(`Exported solar summary for UC ${summary.consumerUnit}.`)
        }
      />

      <SmartMeterTelemetryMonitor
        readings={sampleReadings}
        onRunDiagnostic={(payload) =>
          setEventLog(`Remote ping completed for ${payload.meterSerial}.`)
        }
        onDispatchFieldTeam={(payload) =>
          setEventLog(`Field dispatch created for ${payload.meterSerial}.`)
        }
        onCancelDispatch={(payload) =>
          setEventLog(`Field dispatch cancelled for ${payload.meterSerial}.`)
        }
      />

      <UtilityBillingAndCreditsPanel
        invoices={sampleInvoices}
        onPayInvoice={(invoice) => setEventLog(`Settled invoice ${invoice.billingPeriod}.`)}
        onDisputeInvoice={(invoice) => setEventLog(`Opened review for ${invoice.billingPeriod}.`)}
        onWithdrawDispute={(invoice) =>
          setEventLog(`Withdrew review for ${invoice.billingPeriod}.`)
        }
      />
    </Stack>
  )
}

export const CompleteSuite: Story = {
  name: 'Complete Energy Suite',
  render: () => <CompleteEnergySuiteDemo />,
}

export const SolarGeneration: Story = {
  name: 'SolarGenerationOverview',
  render: () => <SolarGenerationOverview />,
}

export const SmartMeterTelemetry: Story = {
  name: 'SmartMeterTelemetryMonitor',
  render: () => <SmartMeterTelemetryMonitor readings={sampleReadings} />,
}

export const UtilityBillingLedger: Story = {
  name: 'UtilityBillingAndCreditsPanel',
  render: () => <UtilityBillingAndCreditsPanel invoices={sampleInvoices} />,
}
