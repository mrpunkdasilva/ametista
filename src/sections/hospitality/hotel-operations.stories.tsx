import type { Meta, StoryObj } from '@storybook/react-vite'
import { Box } from '../../primitives'
import {
  GuestFolioCard,
  HotelFrontDeskPanel,
  HousekeepingBoard,
} from './index'

const meta: Meta = {
  title: 'Solutions/Hospitality/Hotel PMS Operations',
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Hotel Property Management System (PMS) operational sections: reception front desk & floor-by-floor Room Rack, itemized guest folio with ISS tax & settlement, and housekeeping board with cleaning checklists and linen restock.',
      },
    },
  },
}

export default meta

type Story = StoryObj

export const FrontDeskAndRoomRack: Story = {
  render: () => (
    <HotelFrontDeskPanel
      hotelName="Grand Hotel Atlântico"
      rooms={[
        {
          id: 'r-101',
          number: '101',
          floor: 1,
          wing: 'Ocean Wing',
          category: 'Deluxe King',
          status: 'occupied',
          guestName: 'Mariana Costa',
          checkOutTime: '12:00',
        },
        {
          id: 'r-102',
          number: '102',
          floor: 1,
          wing: 'Ocean Wing',
          category: 'Standard Twin',
          status: 'reserved',
          guestName: 'Carlos Eduardo',
        },
        {
          id: 'r-103',
          number: '103',
          floor: 1,
          wing: 'Garden Wing',
          category: 'Standard Queen',
          status: 'dirty',
        },
        {
          id: 'r-201',
          number: '201',
          floor: 2,
          wing: 'Ocean Wing',
          category: 'Master Suite',
          status: 'available',
        },
        {
          id: 'r-202',
          number: '202',
          floor: 2,
          wing: 'Garden Wing',
          category: 'Deluxe Queen',
          status: 'maintenance',
          maintenanceReason: 'AC compressor service',
        },
      ]}
      movements={[
        {
          id: 'mov-1',
          type: 'check-in',
          roomId: 'r-102',
          roomNumber: '102',
          guestName: 'Carlos Eduardo',
          time: '14:00',
          reservationCode: 'RES-9841',
        },
        {
          id: 'mov-2',
          type: 'check-out',
          roomId: 'r-101',
          roomNumber: '101',
          guestName: 'Mariana Costa',
          time: '12:00',
          reservationCode: 'RES-9810',
        },
      ]}
    />
  ),
}

export const GuestFolio: Story = {
  render: () => (
    <Box className="max-w-2xl">
      <GuestFolioCard
        folioNumber="FOL-2026-0841"
        guestName="Mariana Costa"
        roomNumber="101"
        checkInDate="2026-12-16"
        checkOutDate="2026-12-19"
        nights={3}
        nightlyRate={620}
        issRatePercent={5}
        paymentsReceived={500}
        charges={[
          {
            id: 'chg-1',
            category: 'minibar',
            description: 'Sparkling water & artisan nuts',
            date: '2026-12-17',
            amount: 48,
            quantity: 2,
          },
          {
            id: 'chg-2',
            category: 'restaurant',
            description: 'Bistro dinner — Grilled sea bass',
            date: '2026-12-17',
            amount: 215,
          },
          {
            id: 'chg-3',
            category: 'laundry',
            description: 'Express shirt & blazer pressing',
            date: '2026-12-18',
            amount: 75,
          },
        ]}
      />
    </Box>
  ),
}

export const Housekeeping: Story = {
  render: () => (
    <HousekeepingBoard
      rooms={[
        {
          id: 'hk-103',
          roomNumber: '103',
          floor: 1,
          status: 'dirty',
          priority: 'urgent',
          nextCheckInTime: '14:00',
          assignedTo: 'Fernanda Lima',
          checklist: [
            { id: 't1', label: 'Strip & replace bed linens', completed: true },
            { id: 't2', label: 'Sanitize bathroom & shower glass', completed: false },
            { id: 't3', label: 'Vacuum carpet & mop balcony', completed: false },
            { id: 't4', label: 'Restock minibar & coffee capsules', completed: false },
          ],
          linenRestock: [
            { id: 'l1', item: 'Bath towels', quantity: 2, restocked: true },
            { id: 'l2', item: 'Queen sheet set', quantity: 1, restocked: false },
            { id: 'l3', item: 'Pool towels', quantity: 2, restocked: false },
          ],
        },
        {
          id: 'hk-204',
          roomNumber: '204',
          floor: 2,
          status: 'in-progress',
          priority: 'high',
          nextCheckInTime: '15:30',
          assignedTo: 'Juliana Souza',
          checklist: [
            { id: 't5', label: 'Strip & replace bed linens', completed: true },
            { id: 't6', label: 'Sanitize bathroom & shower glass', completed: true },
            { id: 't7', label: 'Vacuum carpet & mop balcony', completed: false },
          ],
          linenRestock: [
            { id: 'l4', item: 'King sheet set', quantity: 1, restocked: true },
            { id: 'l5', item: 'Bathrobes', quantity: 2, restocked: false },
          ],
        },
      ]}
    />
  ),
}
