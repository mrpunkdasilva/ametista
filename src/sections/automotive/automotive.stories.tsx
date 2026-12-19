import type { Meta, StoryObj } from '@storybook/react-vite'
import {
  InteractiveServiceQuote,
  MaintenanceReminder,
  ServiceBayTracker,
  VehicleCheckInCard,
  type MaintenanceReminderItem,
  type ServiceBayStageEntry,
  type ServiceQuoteItem,
} from './index'

const meta: Meta = {
  title: 'Solutions/Automotive/Automotive Suite',
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Complete automotive workshop, body shop, and detailing suite: `VehicleCheckInCard`, `InspectionChecklist`, `InteractiveServiceQuote`, `ServiceBayTracker`, and `MaintenanceReminder`.',
      },
    },
  },
}

export default meta

type Story = StoryObj

const sampleQuoteItems: ServiceQuoteItem[] = [
  {
    id: 'q-1',
    title: 'Front brake pad set (ceramic)',
    description: 'OEM-grade front axle ceramic brake pads.',
    category: 'parts',
    priority: 'mandatory',
    unitPrice: 380,
    quantity: 1,
    approved: true,
  },
  {
    id: 'q-2',
    title: 'Synthetic engine oil 0W-20 (4L) + filter',
    description: 'Full synthetic oil and OEM oil filter.',
    category: 'parts',
    priority: 'recommended',
    unitPrice: 290,
    quantity: 1,
    approved: true,
  },
  {
    id: 'q-3',
    title: 'Front brake replacement & caliper cleaning',
    description: 'Includes rotor inspection and torque calibration.',
    category: 'labor',
    priority: 'mandatory',
    unitPrice: 220,
    quantity: 1,
    approved: true,
    estimatedHours: 1.5,
  },
  {
    id: 'q-4',
    title: '3D wheel alignment & balancing',
    description: 'Preventive suspension geometry check.',
    category: 'labor',
    priority: 'preventive',
    unitPrice: 180,
    quantity: 1,
    approved: false,
    estimatedHours: 1,
  },
]

const sampleStageEntries: ServiceBayStageEntry[] = [
  {
    stage: 'checkin',
    timestamp: '08:15',
    dateTime: '2026-12-19T08:15:00',
    technician: 'Lucas Ferreira',
    notes: 'Entry inspection completed with 4 photos.',
  },
  {
    stage: 'diagnostics',
    timestamp: '09:10',
    dateTime: '2026-12-19T09:10:00',
    technician: 'Ricardo Almeida',
    notes: 'OBD-II scan clear; front brake pads at 2mm.',
  },
  {
    stage: 'awaiting-approval',
    timestamp: '09:45',
    dateTime: '2026-12-19T09:45:00',
    notes: 'Interactive quote #OS-4821 approved by customer via OTP.',
  },
  {
    stage: 'in-progress',
    timestamp: '10:30',
    dateTime: '2026-12-19T10:30:00',
    technician: 'Ricardo Almeida',
    notes: 'Replacing front brake pads and performing oil service.',
  },
]

const sampleReminders: MaintenanceReminderItem[] = [
  {
    id: 'rem-1',
    serviceName: 'Brake fluid flush (DOT 4)',
    dueDate: '2026-11-30',
    dueMileageKm: 45000,
    lastPerformedAt: '2024-11-28',
    status: 'overdue',
    notes: 'Recommended every 24 months or 45,000 km.',
  },
  {
    id: 'rem-2',
    serviceName: 'Engine oil & filter change',
    dueDate: '2027-01-15',
    dueMileageKm: 50000,
    lastPerformedAt: '2026-07-10',
    status: 'upcoming',
  },
  {
    id: 'rem-3',
    serviceName: 'Timing belt & tensioner inspection',
    dueDate: '2027-08-01',
    dueMileageKm: 60000,
    lastPerformedAt: '2026-02-14',
    status: 'ok',
  },
]

export const VehicleCheckInAndInspection: Story = {
  name: 'VehicleCheckInCard & InspectionChecklist',
  render: () => (
    <VehicleCheckInCard
      initialVehicle={{
        plate: 'ABC-1D23',
        model: 'Honda Civic EXL 2.0',
        year: '2022',
        mileageKm: '48500',
        fuelLevel: 'three-quarters',
      }}
    />
  ),
}

export const InteractiveQuoteApproval: Story = {
  name: 'InteractiveServiceQuote',
  render: () => (
    <InteractiveServiceQuote
      quoteId="OS-4821"
      vehicleLabel="Honda Civic EXL 2.0 (ABC-1D23)"
      customerName="Marcos Oliveira"
      items={sampleQuoteItems}
      onSendWhatsApp={() => undefined}
    />
  ),
}

export const BayTrackerTimeline: Story = {
  name: 'ServiceBayTracker',
  render: () => (
    <ServiceBayTracker
      vehiclePlate="ABC-1D23"
      vehicleModel="Honda Civic EXL 2.0"
      bayName="Box 03"
      currentStage="in-progress"
      technicianName="Ricardo Almeida"
      estimatedReadyAt="Hoje, 16:30"
      stageEntries={sampleStageEntries}
      onNotifyCustomer={() => undefined}
    />
  ),
}

export const MaintenanceAlerts: Story = {
  name: 'MaintenanceReminder',
  render: () => (
    <MaintenanceReminder
      vehicleLabel="Honda Civic EXL 2.0 (ABC-1D23)"
      currentMileageKm={48500}
      reminders={sampleReminders}
      onScheduleMaintenance={() => undefined}
    />
  ),
}
