import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Stack } from '../../primitives'
import {
  CoworkingBookingDeskSection,
  MemberCheckInOpsSection,
  WorkspaceDirectorySection,
  type CoworkingCheckInRecord,
  type CoworkingSpaceUnit,
} from './index'

const meta: Meta = {
  title: 'Solutions/Coworking/Coworking Suite',
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Coworking spaces, rooms & desks operations suite: `WorkspaceDirectorySection`, `CoworkingBookingDeskSection`, and `MemberCheckInOpsSection`.',
      },
    },
  },
}

export default meta

type Story = StoryObj

const sampleSpaces: CoworkingSpaceUnit[] = [
  {
    id: 'spc-hot-1',
    name: 'Atrium Flex Desk',
    category: 'hot-desk',
    status: 'available',
    floor: 2,
    zone: 'Atrium',
    seatNumber: 14,
    capacity: 1,
    hourlyRate: 28,
    dailyPassRate: 110,
    monthlyRate: 890,
    amenities: ['Fiber Wi-Fi 1 Gbps', 'USB-C Power Dock', 'Specialty Coffee Bar'],
    highlightNote: 'Natural light',
  },
  {
    id: 'spc-ded-2',
    name: 'Studio Ergonomic Pod',
    category: 'dedicated-desk',
    status: 'available',
    floor: 2,
    zone: 'North',
    seatNumber: 8,
    capacity: 1,
    hourlyRate: 42,
    dailyPassRate: 160,
    monthlyRate: 1350,
    amenities: ['4K Ultrawide Monitor', 'Lockable Drawer', 'Fiber Wi-Fi 1 Gbps'],
  },
  {
    id: 'spc-off-3',
    name: 'Ametista Acoustic Suite',
    category: 'private-office',
    status: 'available',
    floor: 3,
    zone: 'Tech',
    seatNumber: 4,
    capacity: 6,
    hourlyRate: 145,
    dailyPassRate: 620,
    monthlyRate: 5400,
    amenities: ['Acoustic Glass', 'Dual 4K Display', 'Pantry Access'],
    highlightNote: '24/7 Keycard',
  },
  {
    id: 'spc-mtg-4',
    name: 'Boardroom Paulista',
    category: 'meeting-room',
    status: 'reserved',
    floor: 4,
    zone: 'Exec',
    seatNumber: 2,
    capacity: 12,
    hourlyRate: 190,
    dailyPassRate: 980,
    monthlyRate: 7800,
    amenities: ['4K Conferencing Display', 'Beamforming Mics', 'Glass Whiteboard'],
  },
  {
    id: 'spc-mtg-5',
    name: 'Sprint War Room',
    category: 'meeting-room',
    status: 'available',
    floor: 4,
    zone: 'Lab',
    seatNumber: 5,
    capacity: 8,
    hourlyRate: 150,
    dailyPassRate: 740,
    monthlyRate: 6100,
    amenities: ['4K Conferencing Display', 'Fiber Wi-Fi 1 Gbps', 'Coffee Service'],
  },
  {
    id: 'spc-evt-6',
    name: 'Rooftop Community Lounge',
    category: 'event-lounge',
    status: 'maintenance',
    floor: 6,
    zone: 'Sky',
    seatNumber: 1,
    capacity: 40,
    hourlyRate: 420,
    dailyPassRate: 2400,
    monthlyRate: 14500,
    amenities: ['Modular Stage', 'PA Audio System', 'Pantry & Bar'],
  },
]

const sampleCheckInRecords: CoworkingCheckInRecord[] = [
  {
    id: 'chk-1',
    bookingCode: 'CW-1042',
    spaceName: 'Atrium Flex Desk',
    unitCode: 'FL02-ATRIUM-014',
    category: 'hot-desk',
    billingCycle: 'daily-pass',
    memberName: 'Camila Ribeiro',
    memberEmail: 'camila@estudioalfa.com.br',
    bookingDate: '2026-12-22',
    timeWindow: '09:00 - 18:00',
    durationHours: 8,
    totalAmount: 145,
    status: 'confirmed',
  },
  {
    id: 'chk-2',
    bookingCode: 'CW-1043',
    spaceName: 'Ametista Acoustic Suite',
    unitCode: 'FL03-TECH-004',
    category: 'private-office',
    billingCycle: 'hourly',
    memberName: 'Henrique Salgado',
    memberEmail: 'henrique@nubecloud.io',
    bookingDate: '2026-12-22',
    timeWindow: '09:30 - 13:30',
    durationHours: 4,
    totalAmount: 625,
    status: 'checked-in',
    checkedInAt: '09:26',
  },
  {
    id: 'chk-3',
    bookingCode: 'CW-1044',
    spaceName: 'Sprint War Room',
    unitCode: 'FL04-LAB-005',
    category: 'meeting-room',
    billingCycle: 'hourly',
    memberName: 'Livia Mendonca',
    memberEmail: 'livia@orbitdesign.co',
    bookingDate: '2026-12-22',
    timeWindow: '08:00 - 10:00',
    durationHours: 2,
    totalAmount: 300,
    status: 'completed',
    checkedInAt: '07:55',
  },
  {
    id: 'chk-4',
    bookingCode: 'CW-1045',
    spaceName: 'Studio Ergonomic Pod',
    unitCode: 'FL02-NORTH-008',
    category: 'dedicated-desk',
    billingCycle: 'monthly',
    memberName: 'Thiago Borges',
    memberEmail: 'thiago@borgesdev.com',
    bookingDate: '2026-12-22',
    timeWindow: '08:00 - 20:00',
    durationHours: 8,
    totalAmount: 1350,
    status: 'cancelled',
  },
]

function DirectoryAndBookingDemo() {
  const [selectedSpaceId, setSelectedSpaceId] = useState<string>(sampleSpaces[0]!.id)

  return (
    <Stack space={10}>
      <WorkspaceDirectorySection
        spaces={sampleSpaces}
        selectedSpaceId={selectedSpaceId}
        onSelectSpace={(space) => setSelectedSpaceId(space.id)}
      />
      <CoworkingBookingDeskSection
        spaces={sampleSpaces}
        selectedSpaceId={selectedSpaceId}
        onSelectedSpaceChange={setSelectedSpaceId}
      />
    </Stack>
  )
}

export const DirectoryAndBookingFlow: Story = {
  name: 'WorkspaceDirectory & BookingDesk',
  render: () => <DirectoryAndBookingDemo />,
}

export const WorkspaceDirectory: Story = {
  name: 'WorkspaceDirectorySection',
  render: () => <WorkspaceDirectorySection spaces={sampleSpaces} />,
}

export const BookingDesk: Story = {
  name: 'CoworkingBookingDeskSection',
  render: () => <CoworkingBookingDeskSection spaces={sampleSpaces} />,
}

export const MemberCheckInOperations: Story = {
  name: 'MemberCheckInOpsSection',
  render: () => <MemberCheckInOpsSection bookings={sampleCheckInRecords} />,
}
