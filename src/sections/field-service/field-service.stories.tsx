import type { Meta, StoryObj } from '@storybook/react-vite'
import {
  RepairBenchTimeline,
  TechnicianDispatchBoard,
  TicketIntakeForm,
  type DispatchVisit,
  type RepairOrderRecord,
} from './index'

const meta: Meta = {
  title: 'Solutions/Field Service/Field Service Suite',
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Technical support and field service suite: `TicketIntakeForm` & `SymptomSelector`, `RepairBenchTimeline` & `QuoteApproval`, and `TechnicianDispatchBoard`.',
      },
    },
  },
}

export default meta

type Story = StoryObj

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
        description: 'Visual inspection and ESD intake completed.',
        timestamp: '10/06/2026 09:15',
        status: 'completed',
      },
      {
        id: 't2',
        title: 'Thermal & board diagnostics',
        description: 'Faulty fan controller and dried thermal paste identified.',
        timestamp: '10/06/2026 14:30',
        status: 'completed',
      },
      {
        id: 't3',
        title: 'Awaiting quote approval',
        description: 'Parts and labor quote sent to customer.',
        timestamp: '10/06/2026 15:00',
        status: 'current',
      },
      {
        id: 't4',
        title: 'Repair & stress test',
        status: 'upcoming',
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
        description: 'Board-level thermal service & calibration',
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
        title: 'Field diagnostics completed',
        timestamp: '08/06/2026 10:00',
        status: 'completed',
      },
      {
        id: 'c2',
        title: 'Quote approved',
        timestamp: '08/06/2026 11:20',
        status: 'completed',
      },
      {
        id: 'c3',
        title: 'Capacitor replaced & pressure tested',
        timestamp: '08/06/2026 16:45',
        status: 'completed',
      },
    ],
    quoteItems: [
      {
        id: 'qc1',
        description: 'Dual Run Capacitor 45+5 uF',
        kind: 'part',
        quantity: 1,
        unitPrice: 145,
      },
      {
        id: 'qc2',
        description: 'Field repair & refrigerant check',
        kind: 'labor',
        quantity: 1,
        unitPrice: 280,
      },
    ],
    quoteDecision: 'approved',
    warranty: {
      certificateCode: 'WAR-2026-0988',
      issuedAt: '08/06/2026',
      validUntil: '08/12/2026',
      coverageMonths: 6,
      terms:
        'Covers replaced capacitor and technical labor under normal residential operating conditions.',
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
    address: 'Rua dos Pinheiros, 840 - Apt 42',
    timeWindow: '08:00 - 10:00',
    customerName: 'Carla Nogueira',
    equipmentLabel: 'Solar Inverter 5kW',
    status: 'on-site',
  },
  {
    id: 'v-2',
    osNumber: 'OS-2026-2014',
    technicianId: 'tech-1',
    technicianName: 'Bruno Alves',
    neighborhood: 'Moema',
    address: 'Av. Ibirapuera, 2100',
    timeWindow: '10:00 - 12:00',
    customerName: 'Eduardo Lima',
    equipmentLabel: 'Split HVAC 24000 BTU',
    status: 'scheduled',
  },
  {
    id: 'v-3',
    osNumber: 'OS-2026-2019',
    technicianId: 'tech-2',
    technicianName: 'Rafael Mendes',
    neighborhood: 'Vila Mariana',
    address: 'Rua Domingos de Morais, 1450',
    timeWindow: '14:00 - 16:00',
    customerName: 'Fernanda Rocha',
    equipmentLabel: 'Enterprise Fiber ONT & Mesh',
    status: 'en-route',
  },
]

export const TicketIntake: Story = {
  name: 'TicketIntakeForm & SymptomSelector',
  render: () => <TicketIntakeForm />,
}

export const RepairBenchAndQuote: Story = {
  name: 'RepairBenchTimeline & QuoteApproval',
  render: () => (
    <RepairBenchTimeline
      orders={sampleOrders}
      defaultOsNumber="OS-2026-1042"
      defaultCpf="123.456.789-09"
    />
  ),
}

export const RepairBenchWarranty: Story = {
  name: 'RepairBenchTimeline (Completed + Warranty)',
  render: () => (
    <RepairBenchTimeline
      orders={sampleOrders}
      defaultOsNumber="OS-2026-0988"
      defaultCpf="987.654.321-00"
    />
  ),
}

export const DispatchBoard: Story = {
  name: 'TechnicianDispatchBoard',
  render: () => <TechnicianDispatchBoard dateLabel="June 15, 2026" visits={sampleVisits} />,
}
