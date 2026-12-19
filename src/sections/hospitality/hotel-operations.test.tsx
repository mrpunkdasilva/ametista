import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import {
  GuestFolioCard,
  HotelFrontDeskPanel,
  HousekeepingBoard,
} from './index'

describe('Hospitality PMS Operations', () => {
  it('filters Room Rack by floor, checks in/out, toggles maintenance, and passes axe-core in HotelFrontDeskPanel', async () => {
    const user = userEvent.setup()
    const onCheckIn = vi.fn()
    const onCheckOut = vi.fn()
    const onToggleMaintenance = vi.fn()

    const { container } = render(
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
            id: 'r-201',
            number: '201',
            floor: 2,
            wing: 'Ocean Wing',
            category: 'Master Suite',
            status: 'reserved',
            guestName: 'Carlos Eduardo',
          },
        ]}
        movements={[
          {
            id: 'mov-1',
            type: 'check-in',
            roomId: 'r-201',
            roomNumber: '201',
            guestName: 'Carlos Eduardo',
            time: '14:00',
            reservationCode: 'RES-9841',
          },
        ]}
        onCheckIn={onCheckIn}
        onCheckOut={onCheckOut}
        onToggleMaintenance={onToggleMaintenance}
      />,
    )

    // Filter to Floor 2
    const floor2Btn = screen.getByRole('button', { name: 'Floor 2' })
    await user.click(floor2Btn)
    expect(floor2Btn).toHaveAttribute('aria-pressed', 'true')
    expect(screen.queryByRole('article', { name: 'Room 101' })).not.toBeInTheDocument()
    expect(screen.getByRole('article', { name: 'Room 201' })).toBeInTheDocument()

    // Check in Room 201
    const room201 = screen.getByRole('article', { name: 'Room 201' })
    await user.click(within(room201).getByRole('button', { name: 'Check in' }))
    expect(onCheckIn).toHaveBeenCalledWith('r-201')

    // Switch back to All floors and check out Room 101
    await user.click(screen.getByRole('button', { name: 'All floors' }))
    const room101 = screen.getByRole('article', { name: 'Room 101' })
    await user.click(within(room101).getByRole('button', { name: 'Check out' }))
    expect(onCheckOut).toHaveBeenCalledWith('r-101')

    // Toggle maintenance block on Room 101
    await user.click(screen.getByRole('switch', { name: 'Block Room 101 for maintenance' }))
    expect(onToggleMaintenance).toHaveBeenCalledWith('r-101', true)

    await expectNoA11yViolations(container)
  })

  it('posts extra charges, computes ISS tax, settles folio, and passes axe-core in GuestFolioCard', async () => {
    const user = userEvent.setup()
    const onAddCharge = vi.fn()
    const onSettleFolio = vi.fn()

    const { container } = render(
      <GuestFolioCard
        folioNumber="FOL-2026-0841"
        guestName="Mariana Costa"
        roomNumber="101"
        checkInDate="2026-12-16"
        checkOutDate="2026-12-18"
        nights={2}
        nightlyRate={500}
        issRatePercent={5}
        paymentsReceived={200}
        charges={[
          {
            id: 'chg-1',
            category: 'minibar',
            description: 'Sparkling water',
            date: '2026-12-17',
            amount: 50,
          },
        ]}
        onAddCharge={onAddCharge}
        onSettleFolio={onSettleFolio}
      />,
    )

    // Post a new laundry charge of 100
    await user.type(screen.getByLabelText('Charge description'), 'Express pressing')
    await user.type(screen.getByLabelText('Amount (BRL)'), '100')
    await user.click(screen.getByRole('button', { name: 'Add charge' }))

    expect(onAddCharge).toHaveBeenCalledWith(
      expect.objectContaining({
        category: 'minibar',
        description: 'Express pressing',
        amount: 100,
      }),
    )

    // Subtotal = 1000 + 50 + 100 = 1150; ISS 5% = 57.5; Gross = 1207.5; Balance = 1007.5
    await user.click(screen.getByRole('button', { name: 'Settle folio & issue receipt' }))
    expect(onSettleFolio).toHaveBeenCalledWith({
      folioNumber: 'FOL-2026-0841',
      paymentMethod: 'credit-card',
      issAmount: 57.5,
      totalDue: 1007.5,
    })
    expect(screen.getByRole('button', { name: 'Folio settled' })).toBeDisabled()

    await expectNoA11yViolations(container)
  })

  it('toggles cleaning tasks, linen restock, priority filters, and passes axe-core in HousekeepingBoard', async () => {
    const user = userEvent.setup()
    const onToggleTask = vi.fn()
    const onRestockLinen = vi.fn()

    const { container } = render(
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
              { id: 't1', label: 'Sanitize bathroom', completed: false },
              { id: 't2', label: 'Change bed linens', completed: true },
            ],
            linenRestock: [{ id: 'l1', item: 'Bath towels', quantity: 2, restocked: false }],
          },
          {
            id: 'hk-204',
            roomNumber: '204',
            floor: 2,
            status: 'clean',
            priority: 'normal',
            checklist: [{ id: 't3', label: 'Final inspection', completed: true }],
            linenRestock: [],
          },
        ]}
        onToggleTask={onToggleTask}
        onRestockLinen={onRestockLinen}
      />,
    )

    // Filter by Urgent check-in
    const urgentBtn = screen.getByRole('button', { name: 'Urgent check-in' })
    await user.click(urgentBtn)
    expect(urgentBtn).toHaveAttribute('aria-pressed', 'true')
    expect(screen.queryByRole('article', { name: 'Housekeeping Room 204' })).not.toBeInTheDocument()

    // Toggle task & linen restock
    await user.click(screen.getByRole('checkbox', { name: 'Sanitize bathroom' }))
    expect(onToggleTask).toHaveBeenCalledWith('hk-103', 't1', true)

    const towelBtn = screen.getByRole('button', { name: '2x Bath towels' })
    expect(towelBtn).toHaveAttribute('aria-pressed', 'false')
    await user.click(towelBtn)
    expect(towelBtn).toHaveAttribute('aria-pressed', 'true')
    expect(onRestockLinen).toHaveBeenCalledWith('hk-103', 'l1', true)

    await expectNoA11yViolations(container)
  })
})
