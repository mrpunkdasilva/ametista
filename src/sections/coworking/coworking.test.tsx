import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import {
  buildCoworkingAccessPayload,
  buildCoworkingBookingSummary,
  buildCoworkingWhatsAppUrl,
  calculateCoworkingTotal,
  CoworkingDomain,
  formatCoworkingCurrency,
  formatWorkspaceUnitCode,
  normalizeBookingReference,
} from '../../domains/coworking/coworking.domain'
import { expectNoA11yViolations } from '../../tests/a11y'
import {
  CoworkingBookingDeskSection,
  MemberCheckInOpsSection,
  WorkspaceDirectorySection,
  type CoworkingCheckInRecord,
  type CoworkingSpaceUnit,
} from './index'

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
    hourlyRate: 30,
    dailyPassRate: 110,
    monthlyRate: 890,
    amenities: ['Fiber Wi-Fi 1 Gbps', 'Specialty Coffee Bar'],
    highlightNote: 'Natural light',
  },
  {
    id: 'spc-off-2',
    name: 'Ametista Acoustic Suite',
    category: 'private-office',
    status: 'available',
    floor: 3,
    zone: 'Tech',
    seatNumber: 4,
    capacity: 6,
    hourlyRate: 150,
    dailyPassRate: 620,
    monthlyRate: 5400,
    amenities: ['Dual 4K Display', 'Pantry Access'],
  },
  {
    id: 'spc-mtg-3',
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
    amenities: ['4K Conferencing Display'],
  },
]

const sampleBookings: CoworkingCheckInRecord[] = [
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
    totalAmount: 600,
    status: 'checked-in',
    checkedInAt: '09:26',
  },
  {
    id: 'chk-3',
    bookingCode: 'CW-1045',
    spaceName: 'Boardroom Paulista',
    unitCode: 'FL04-EXEC-002',
    category: 'meeting-room',
    billingCycle: 'hourly',
    memberName: 'Thiago Borges',
    memberEmail: 'thiago@borgesdev.com',
    bookingDate: '2026-12-22',
    timeWindow: '14:00 - 16:00',
    durationHours: 2,
    totalAmount: 380,
    status: 'cancelled',
  },
]

describe('Coworking Sections & Domain', () => {
  it('filters workspaces by category tab and search query, selects bookable spaces, and passes a11y', async () => {
    const user = userEvent.setup()
    const onSelectSpace = vi.fn()

    const { container } = render(
      <WorkspaceDirectorySection spaces={sampleSpaces} onSelectSpace={onSelectSpace} />,
    )

    expect(screen.getByText('FL02-ATRIUM-014')).toBeInTheDocument()
    expect(screen.getByText('FL03-TECH-004')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Boardroom Paulista is Reserved/i })).toBeDisabled()

    await user.click(screen.getByRole('tab', { name: /Private Office \(1\)/i }))
    expect(screen.getByText('Ametista Acoustic Suite')).toBeInTheDocument()
    expect(screen.queryByText('Atrium Flex Desk')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Select Space: Ametista Acoustic Suite/i }))
    expect(onSelectSpace).toHaveBeenCalledWith(sampleSpaces[1])

    await user.type(screen.getByLabelText(/Search workspaces/i), 'NonExistentRoom')
    expect(screen.getByText('No workspaces match these filters')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Clear Filters' }))
    expect(screen.getByText('Atrium Flex Desk')).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('configures reservation duration and add-ons, validates inputs, generates QR access pass, and allows modification', async () => {
    const user = userEvent.setup()
    const onConfirmBooking = vi.fn()

    const { container } = render(
      <CoworkingBookingDeskSection
        spaces={sampleSpaces}
        defaultMemberName=""
        defaultDurationHours={4}
        onConfirmBooking={onConfirmBooking}
      />,
    )

    // Validation error when member name is empty
    await user.click(screen.getByRole('button', { name: /Generate Access Pass/i }))
    expect(screen.getByText('Missing booking details')).toBeInTheDocument()

    await user.type(screen.getByLabelText(/Member full name/i), 'Camila Ribeiro')
    await user.click(screen.getByRole('button', { name: '8h' }))
    await user.click(screen.getByRole('button', { name: /Increase booking hours/i }))
    await user.click(screen.getByRole('checkbox', { name: /4K Dual Monitor Kit/i }))

    // 9 hours * R$ 30 + R$ 45 = R$ 315,00
    expect(screen.getByText(/^Total: R\$\s*315,00$/)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Generate Access Pass/i }))

    expect(onConfirmBooking).toHaveBeenCalledTimes(1)
    const [summary, payload] = onConfirmBooking.mock.calls[0]!
    expect(summary).toMatchObject({
      bookingCode: 'CW-2048',
      spaceName: 'Atrium Flex Desk',
      unitCode: 'FL02-ATRIUM-014',
      memberName: 'Camila Ribeiro',
      durationHours: 9,
      totalAmount: 315,
    })
    expect(JSON.parse(payload)).toMatchObject({
      code: 'CW-2048',
      unit: 'FL02-ATRIUM-014',
      member: 'Camila Ribeiro',
    })
    expect(screen.getByText('Digital QR Access Pass Ready')).toBeInTheDocument()

    await expectNoA11yViolations(container)

    // Reversible flow
    await user.click(screen.getByRole('button', { name: /Modify Booking/i }))
    expect(screen.getByText('Live Quote & Access Preview')).toBeInTheDocument()
  })

  it('validates booking code, transitions check-in status with undo, filters tabs, and passes a11y', async () => {
    const user = userEvent.setup()
    const onStatusChange = vi.fn()

    const { container } = render(
      <MemberCheckInOpsSection bookings={sampleBookings} onStatusChange={onStatusChange} />,
    )

    // Validate empty input alert
    await user.click(screen.getByRole('button', { name: /Validate & Check In/i }))
    expect(screen.getByText('Enter a booking reference')).toBeInTheDocument()

    // Validate normalized code '1042' -> 'CW-1042'
    await user.type(screen.getByLabelText(/Validate booking code/i), '1042')
    await user.click(screen.getByRole('button', { name: /Validate & Check In/i }))

    expect(onStatusChange).toHaveBeenCalledWith(
      'chk-1',
      'checked-in',
      expect.objectContaining({ bookingCode: 'CW-1042', status: 'checked-in' }),
    )
    expect(screen.getByText('Checked In: CW-1042')).toBeInTheDocument()

    // Undo transition
    await user.click(screen.getByRole('button', { name: /Undo/i }))
    expect(onStatusChange).toHaveBeenLastCalledWith(
      'chk-1',
      'confirmed',
      expect.objectContaining({ bookingCode: 'CW-1042', status: 'confirmed' }),
    )

    // Switch to Cancelled tab and reopen booking
    await user.click(screen.getByRole('tab', { name: /Cancelled \(1\)/i }))
    await user.click(screen.getByRole('button', { name: /Reopen CW-1045/i }))
    expect(onStatusChange).toHaveBeenLastCalledWith(
      'chk-3',
      'confirmed',
      expect.objectContaining({ bookingCode: 'CW-1045', status: 'confirmed' }),
    )

    await expectNoA11yViolations(container)
  })

  it('uses CoworkingDomain metadata, formatters, and builders accurately', () => {
    expect(CoworkingDomain.workspaceCategoryMeta['private-office'].label).toBe('Private Office')
    expect(CoworkingDomain.deskAvailabilityMeta.available.bookable).toBe(true)
    expect(formatCoworkingCurrency(145)).toContain('145,00')
    expect(formatWorkspaceUnitCode(3, 'tech', 4)).toBe('FL03-TECH-004')
    expect(normalizeBookingReference('cw1042')).toBe('CW-1042')
    expect(
      calculateCoworkingTotal(50, 4, [{ id: 'a1', name: 'Monitor', unitPrice: 40, quantity: 1 }]),
    ).toBe(240)

    const payload = buildCoworkingAccessPayload({
      bookingCode: '1042',
      spaceName: 'Atrium Flex Desk',
      unitCode: 'FL02-ATRIUM-014',
      category: 'hot-desk',
      memberName: 'Camila Ribeiro',
      bookingDate: '2026-12-22',
      accessTier: 'daily-pass',
    })
    expect(JSON.parse(payload)).toMatchObject({ code: 'CW-1042', accessTier: 'daily-pass' })

    const summaryText = buildCoworkingBookingSummary({
      bookingCode: '1042',
      spaceName: 'Atrium Flex Desk',
      unitCode: 'FL02-ATRIUM-014',
      category: 'hot-desk',
      billingCycle: 'daily-pass',
      memberName: 'Camila Ribeiro',
      bookingDate: '2026-12-22',
      durationHours: 8,
      addOns: [],
      totalAmount: 110,
    })
    expect(summaryText).toContain('Booking Reference: CW-1042')
    expect(buildCoworkingWhatsAppUrl('(11) 99999-0000', 'Hello')).toBe(
      'https://wa.me/11999990000?text=Hello',
    )
  })
})
