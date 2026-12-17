import {
  CalendarClock,
  CheckCircle2,
  KeyRound,
  QrCode,
  ShieldCheck,
  Trash2,
  UserPlus,
  XCircle,
} from 'lucide-react'
import { useState } from 'react'
import { Alert } from '../../components/alert/alert'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card } from '../../components/card/card'
import { CopyButton } from '../../components/copy-button/copy-button'
import { DateRangePicker, type DateRangeValue } from '../../components/date-picker/date-picker'
import { Divider } from '../../components/divider/divider'
import { EmptyState } from '../../components/empty-state/empty-state'
import { Input } from '../../components/input/input'
import { MaskedInput } from '../../components/masked-input/masked-input'
import { RadioGroup } from '../../components/radio-group/radio-group'
import { Select } from '../../components/select/select'
import { Tabs, type TabItem } from '../../components/tabs/tabs'
import { Textarea } from '../../components/textarea/textarea'
import { Timeline, type TimelineItem } from '../../components/timeline/timeline'
import { cn } from '../../lib/cn'
import { Box, Grid, Heading, Inline, Span, Stack, Text } from '../../primitives'

export type HospitalityPaymentMethod = 'pix-30' | 'pix-50' | 'card-installments' | 'guarantee'

export interface CompanionGuest {
  id: string
  fullName: string
  cpf: string
}

export interface BookingCheckoutSubmission {
  fullName: string
  cpf: string
  whatsapp: string
  email: string
  arrivalTime: string
  specialRequests: string
  companions: CompanionGuest[]
  paymentMethod: HospitalityPaymentMethod
  installments: number
  amountDueNow: number
  balanceOnCheckIn: number
}

export interface BookingVoucher {
  code: string
  accessCode: string
  accessInstructions: string
  propertyName: string
  unitName: string
  checkInLabel: string
  checkOutLabel: string
  timeline: readonly TimelineItem[]
}

export interface BookingCheckoutFlowProps {
  /** Property & unit summary shown at checkout. */
  propertyName: string
  unitName: string
  checkInLabel: string
  checkOutLabel: string
  totalAmount: number
  /** Optional pre-confirmed voucher to render confirmation state directly. */
  confirmedVoucher?: BookingVoucher
  /** Currency formatter (defaults to BRL). */
  formatCurrency?: (amount: number) => string
  /** Callback fired when the guest submits checkout. */
  onConfirmBooking?: (submission: BookingCheckoutSubmission) => void
  className?: string
}

function defaultFormatBRL(amount: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amount)
}

const ARRIVAL_OPTIONS = [
  { label: '14:00 – 16:00 (Standard check-in)', value: '14:00-16:00' },
  { label: '16:00 – 18:00', value: '16:00-18:00' },
  { label: '18:00 – 21:00', value: '18:00-21:00' },
  { label: 'After 21:00 (Self check-in)', value: 'after-21:00' },
] as const

const INSTALLMENT_OPTIONS = [
  { label: '1x interest-free', value: '1' },
  { label: '2x interest-free', value: '2' },
  { label: '3x interest-free', value: '3' },
  { label: '6x interest-free', value: '6' },
] as const

/**
 * Hospitality checkout & web check-in flow with primary guest + companion CPF/WhatsApp,
 * Brazilian payment options (30%/50% Pix deposit + check-in balance, installment card),
 * and final voucher with `CopyButton`, access code, and stay `Timeline`.
 */
export function BookingCheckoutFlow({
  propertyName,
  unitName,
  checkInLabel,
  checkOutLabel,
  totalAmount,
  confirmedVoucher,
  formatCurrency = defaultFormatBRL,
  onConfirmBooking,
  className,
}: BookingCheckoutFlowProps) {
  const [fullName, setFullName] = useState('')
  const [cpf, setCpf] = useState('')
  const [whatsapp, setWhatsapp] = useState('')
  const [email, setEmail] = useState('')
  const [arrivalTime, setArrivalTime] = useState<string>('14:00-16:00')
  const [specialRequests, setSpecialRequests] = useState('')
  const [companions, setCompanions] = useState<CompanionGuest[]>([])
  const [paymentMethod, setPaymentMethod] = useState<HospitalityPaymentMethod>('pix-30')
  const [installments, setInstallments] = useState<string>('3')
  const [formError, setFormError] = useState<string | null>(null)
  const [voucher, setVoucher] = useState<BookingVoucher | undefined>(confirmedVoucher)

  const addCompanion = () => {
    setCompanions((prev) => [
      ...prev,
      { id: `companion-${prev.length + 1}-${Date.now()}`, fullName: '', cpf: '' },
    ])
  }

  const updateCompanion = (id: string, field: 'fullName' | 'cpf', value: string) => {
    setCompanions((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item)),
    )
  }

  const removeCompanion = (id: string) => {
    setCompanions((prev) => prev.filter((item) => item.id !== id))
  }

  const calculateSplit = (method: HospitalityPaymentMethod) => {
    if (method === 'pix-30') {
      const now = Math.round(totalAmount * 0.3)
      return { amountDueNow: now, balanceOnCheckIn: totalAmount - now }
    }
    if (method === 'pix-50') {
      const now = Math.round(totalAmount * 0.5)
      return { amountDueNow: now, balanceOnCheckIn: totalAmount - now }
    }
    if (method === 'guarantee') {
      return { amountDueNow: 0, balanceOnCheckIn: totalAmount }
    }
    return { amountDueNow: totalAmount, balanceOnCheckIn: 0 }
  }

  const { amountDueNow, balanceOnCheckIn } = calculateSplit(paymentMethod)

  const handleConfirm = () => {
    if (!fullName.trim() || !cpf.trim() || !whatsapp.trim()) {
      setFormError('Please fill in the primary guest name, CPF, and WhatsApp number.')
      return
    }
    setFormError(null)

    const submission: BookingCheckoutSubmission = {
      fullName: fullName.trim(),
      cpf,
      whatsapp,
      email: email.trim(),
      arrivalTime,
      specialRequests: specialRequests.trim(),
      companions,
      paymentMethod,
      installments: Number(installments) || 1,
      amountDueNow,
      balanceOnCheckIn,
    }

    onConfirmBooking?.(submission)

    if (!confirmedVoucher) {
      setVoucher({
        code: 'RES-2026-8492',
        accessCode: '4829#',
        accessInstructions:
          'Present your photo ID at the 24h concierge or enter 4829# on the smart lock keypad.',
        propertyName,
        unitName,
        checkInLabel,
        checkOutLabel,
        timeline: [
          {
            id: 'confirmed',
            title: 'Booking confirmed',
            description: 'Pix deposit verified and unit reserved.',
            timestamp: 'Today',
            status: 'completed',
          },
          {
            id: 'web-checkin',
            title: 'Web Check-in',
            description: 'Guest & companion documents registered.',
            timestamp: 'Completed',
            status: 'current',
          },
          {
            id: 'checkin',
            title: 'Check-in',
            description: `${checkInLabel} • Smart lock active from 14:00.`,
            timestamp: checkInLabel,
            status: 'upcoming',
          },
          {
            id: 'checkout',
            title: 'Check-out',
            description: `${checkOutLabel} • Departure until 12:00.`,
            timestamp: checkOutLabel,
            status: 'upcoming',
          },
        ],
      })
    }
  }

  if (voucher) {
    return (
      <Card className={cn('p-5 sm:p-6', className)}>
        <Stack space={5}>
          <Alert tone="success" title="Reservation confirmed">
            Your stay at {voucher.propertyName} ({voucher.unitName}) is confirmed.
          </Alert>

          <Grid columns={1} space={4} className="md:grid-cols-2">
            <Box className="rounded-am-md border border-am-border bg-am-surface-muted/40 p-4">
              <Stack space={2}>
                <Text variant="caption" color="muted">
                  Booking voucher code
                </Text>
                <Box className="flex items-center justify-between gap-2">
                  <Span className="font-mono text-lg font-bold text-am-foreground">
                    {voucher.code}
                  </Span>
                  <CopyButton value={voucher.code} label="Copy voucher" copiedLabel="Copied" />
                </Box>
                <Text variant="caption" color="muted">
                  {voucher.checkInLabel} → {voucher.checkOutLabel}
                </Text>
              </Stack>
            </Box>

            <Box className="rounded-am-md border border-am-border bg-am-surface-muted/40 p-4">
              <Stack space={2}>
                <Inline space={1.5} align="center" className="text-am-muted">
                  <KeyRound aria-hidden="true" className="size-3.5" />
                  <Text variant="caption" color="muted">
                    Smart lock / concierge access code
                  </Text>
                </Inline>
                <Box className="flex items-center justify-between gap-2">
                  <Span className="font-mono text-lg font-bold text-am-primary">
                    {voucher.accessCode}
                  </Span>
                  <CopyButton value={voucher.accessCode} label="Copy PIN" copiedLabel="Copied" />
                </Box>
                <Text variant="caption" color="muted">
                  {voucher.accessInstructions}
                </Text>
              </Stack>
            </Box>
          </Grid>

          <Divider />

          <Stack space={2}>
            <Heading level={4} className="text-sm font-semibold text-am-foreground">
              Stay timeline
            </Heading>
            <Timeline items={voucher.timeline} orientation="vertical" />
          </Stack>
        </Stack>
      </Card>
    )
  }

  return (
    <Card className={cn('p-5 sm:p-6', className)}>
      <Stack space={5}>
        <Box className="flex flex-wrap items-start justify-between gap-2">
          <Stack space={0.5}>
            <Heading level={3} className="text-lg font-semibold text-am-foreground">
              Guest details &amp; Web Check-in
            </Heading>
            <Text variant="caption" color="muted">
              {propertyName} • {unitName} ({checkInLabel} → {checkOutLabel})
            </Text>
          </Stack>
          <Badge tone="primary">{formatCurrency(totalAmount)} total</Badge>
        </Box>

        {formError ? (
          <Alert tone="danger" title="Missing required details">
            {formError}
          </Alert>
        ) : null}

        <Grid columns={1} space={3} className="sm:grid-cols-2">
          <Input
            label="Primary guest full name"
            required
            placeholder="e.g. Marina Costa"
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
          />
          <MaskedInput
            label="CPF"
            required
            mask="cpf"
            placeholder="000.000.000-00"
            value={cpf}
            onChange={(event) => setCpf(event.target.value)}
          />
          <MaskedInput
            label="WhatsApp"
            required
            mask="phone"
            placeholder="(48) 99999-9999"
            value={whatsapp}
            onChange={(event) => setWhatsapp(event.target.value)}
          />
          <Input
            label="Email"
            type="email"
            placeholder="marina@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </Grid>

        <Grid columns={1} space={3} className="sm:grid-cols-2">
          <Select
            label="Estimated arrival time"
            options={[...ARRIVAL_OPTIONS]}
            value={arrivalTime}
            onValueChange={(val) => setArrivalTime(val ?? '14:00-16:00')}
          />
          <Textarea
            label="Special requests"
            placeholder="Crib, ground floor, early parking access..."
            value={specialRequests}
            onChange={(event) => setSpecialRequests(event.target.value)}
          />
        </Grid>

        <Stack space={3}>
          <Box className="flex items-center justify-between gap-2">
            <Heading level={4} className="text-sm font-semibold text-am-foreground">
              Companions ({companions.length})
            </Heading>
            <Button
              size="sm"
              variant="secondary"
              onClick={addCompanion}
              startIcon={<UserPlus aria-hidden="true" className="size-3.5" />}
            >
              Add companion
            </Button>
          </Box>

          {companions.map((companion, index) => (
            <Grid
              key={companion.id}
              columns={1}
              space={3}
              className="rounded-am-md border border-am-border bg-am-surface-muted/30 p-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
            >
              <Input
                label={`Companion ${index + 1} name`}
                placeholder="Full name"
                value={companion.fullName}
                onChange={(event) => updateCompanion(companion.id, 'fullName', event.target.value)}
              />
              <MaskedInput
                label={`Companion ${index + 1} CPF`}
                mask="cpf"
                placeholder="000.000.000-00"
                value={companion.cpf}
                onChange={(event) => updateCompanion(companion.id, 'cpf', event.target.value)}
              />
              <Button
                size="sm"
                variant="tertiary"
                aria-label={`Remove companion ${index + 1}`}
                onClick={() => removeCompanion(companion.id)}
              >
                <Trash2 aria-hidden="true" className="size-4 text-am-danger" />
              </Button>
            </Grid>
          ))}
        </Stack>

        <Divider />

        <Stack space={3}>
          <Heading level={4} className="text-sm font-semibold text-am-foreground">
            Payment method
          </Heading>

          <RadioGroup
            label="Select Brazilian payment option"
            variant="card"
            value={paymentMethod}
            onValueChange={(val) => setPaymentMethod(val as HospitalityPaymentMethod)}
            options={[
              {
                value: 'pix-30',
                label: '30% Pix deposit + 70% on check-in',
                description: `Pay ${formatCurrency(Math.round(totalAmount * 0.3))} now via instant Pix`,
              },
              {
                value: 'pix-50',
                label: '50% Pix deposit + 50% on check-in',
                description: `Pay ${formatCurrency(Math.round(totalAmount * 0.5))} now via instant Pix`,
              },
              {
                value: 'card-installments',
                label: 'Credit card (up to 6x interest-free)',
                description: `Full stay ${formatCurrency(totalAmount)} split in monthly installments`,
              },
              {
                value: 'guarantee',
                label: 'Booking guarantee (pay at property)',
                description: 'Hold reservation with card guarantee and pay on arrival',
              },
            ]}
          />

          {paymentMethod === 'card-installments' ? (
            <Select
              label="Installments"
              options={[...INSTALLMENT_OPTIONS]}
              value={installments}
              onValueChange={(val) => setInstallments(val ?? '3')}
            />
          ) : null}

          <Box className="rounded-am-md border border-am-border bg-am-surface-muted/50 p-3.5">
            <Grid columns={2} space={3}>
              <Stack space={0}>
                <Text variant="caption" color="muted">
                  Due now
                </Text>
                <Span className="text-base font-bold text-am-primary tabular-nums">
                  {formatCurrency(amountDueNow)}
                </Span>
              </Stack>
              <Stack space={0} align="end">
                <Text variant="caption" color="muted">
                  Balance on check-in
                </Text>
                <Span className="text-base font-semibold text-am-foreground tabular-nums">
                  {formatCurrency(balanceOnCheckIn)}
                </Span>
              </Stack>
            </Grid>
          </Box>
        </Stack>

        <Button
          size="lg"
          fullWidth
          onClick={handleConfirm}
          startIcon={
            paymentMethod.startsWith('pix') ? (
              <QrCode aria-hidden="true" className="size-4" />
            ) : (
              <ShieldCheck aria-hidden="true" className="size-4" />
            )
          }
        >
          Confirm booking &amp; generate voucher
        </Button>
      </Stack>
    </Card>
  )
}

export type BookingStatus = 'active' | 'past' | 'cancelled'

export interface BookingRecord {
  id: string
  code: string
  propertyName: string
  unitName: string
  dateRange: DateRangeValue
  guests: number
  nightlyRate: number
  totalPaid: number
  status: BookingStatus
  refundPolicy: string
}

export interface MyBookingsPanelProps {
  /** List of guest bookings. */
  bookings: readonly BookingRecord[]
  /** Callback fired when dates or guest count are updated. */
  onUpdateBooking?: (
    bookingId: string,
    updates: { dateRange: DateRangeValue; guests: number; differenceAmount: number },
  ) => void
  /** Callback fired when a booking is cancelled. */
  onCancelBooking?: (bookingId: string) => void
  /** Currency formatter (defaults to BRL). */
  formatCurrency?: (amount: number) => string
  className?: string
}

function computeNights(range: DateRangeValue): number {
  if (!range.start || !range.end) return 1
  const startMs = new Date(`${range.start}T00:00:00`).getTime()
  const endMs = new Date(`${range.end}T00:00:00`).getTime()
  const diff = Math.round((endMs - startMs) / (1000 * 60 * 60 * 24))
  return Math.max(1, diff)
}

/**
 * Guest portal panel for viewing active and past bookings, modifying dates or
 * guest counts with real-time price difference calculation, and cancelling
 * according to the refund policy.
 */
export function MyBookingsPanel({
  bookings,
  onUpdateBooking,
  onCancelBooking,
  formatCurrency = defaultFormatBRL,
  className,
}: MyBookingsPanelProps) {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [draftRange, setDraftRange] = useState<DateRangeValue>({})
  const [draftGuests, setDraftGuests] = useState<number>(2)
  const [cancellingId, setCancellingId] = useState<string | null>(null)

  const startEdit = (booking: BookingRecord) => {
    setEditingId(booking.id)
    setCancellingId(null)
    setDraftRange(booking.dateRange)
    setDraftGuests(booking.guests)
  }

  const renderBookingList = (items: readonly BookingRecord[]) => {
    if (items.length === 0) {
      return (
        <EmptyState
          title="No bookings found"
          description="Your upcoming and past reservations will appear here."
          icon={<CalendarClock aria-hidden="true" className="size-8 text-am-muted" />}
        />
      )
    }

    return (
      <Stack space={3} className="pt-3">
        {items.map((booking) => {
          const isEditing = editingId === booking.id
          const isCancelling = cancellingId === booking.id
          const newNights = computeNights(isEditing ? draftRange : booking.dateRange)
          const extraGuestFee =
            isEditing && draftGuests > booking.guests ? (draftGuests - booking.guests) * 60 : 0
          const updatedTotal = newNights * booking.nightlyRate + extraGuestFee
          const differenceAmount = updatedTotal - booking.totalPaid

          const statusTone =
            booking.status === 'active'
              ? 'success'
              : booking.status === 'cancelled'
                ? 'danger'
                : 'neutral'

          return (
            <Card key={booking.id} variant="outlined" className="p-4">
              <Stack space={3}>
                <Box className="flex flex-wrap items-start justify-between gap-2">
                  <Stack space={0.5}>
                    <Inline space={2} align="center">
                      <Heading level={4} className="text-sm font-semibold text-am-foreground">
                        {booking.propertyName} — {booking.unitName}
                      </Heading>
                      <Badge tone={statusTone}>{booking.status}</Badge>
                    </Inline>
                    <Text variant="caption" color="muted">
                      Voucher {booking.code} • {booking.dateRange.start} → {booking.dateRange.end}{' '}
                      • {booking.guests} {booking.guests === 1 ? 'guest' : 'guests'}
                    </Text>
                  </Stack>

                  <Span className="text-sm font-bold text-am-foreground tabular-nums">
                    {formatCurrency(booking.totalPaid)}
                  </Span>
                </Box>

                {isEditing ? (
                  <Box className="rounded-am-md border border-am-border bg-am-surface-muted/40 p-3.5">
                    <Stack space={3}>
                      <Grid columns={1} space={3} className="sm:grid-cols-2">
                        <DateRangePicker
                          label="New dates"
                          value={draftRange}
                          onChange={setDraftRange}
                        />
                        <Select
                          label="Guests"
                          value={String(draftGuests)}
                          onValueChange={(val) => setDraftGuests(Number(val ?? booking.guests))}
                          options={[1, 2, 3, 4, 5, 6].map((n) => ({
                            label: `${n} ${n === 1 ? 'guest' : 'guests'}`,
                            value: String(n),
                          }))}
                        />
                      </Grid>

                      <Box className="flex items-center justify-between text-xs">
                        <Text variant="caption" color="muted">
                          Price difference
                        </Text>
                        <Span
                          className={cn(
                            'font-semibold tabular-nums',
                            differenceAmount > 0 ? 'text-am-warning' : 'text-am-success',
                          )}
                        >
                          {differenceAmount >= 0
                            ? `+ ${formatCurrency(differenceAmount)}`
                            : `- ${formatCurrency(Math.abs(differenceAmount))}`}
                        </Span>
                      </Box>

                      <Inline space={2} className="justify-end">
                        <Button
                          size="sm"
                          variant="tertiary"
                          onClick={() => setEditingId(null)}
                        >
                          Discard
                        </Button>
                        <Button
                          size="sm"
                          startIcon={<CheckCircle2 aria-hidden="true" className="size-3.5" />}
                          onClick={() => {
                            onUpdateBooking?.(booking.id, {
                              dateRange: draftRange,
                              guests: draftGuests,
                              differenceAmount,
                            })
                            setEditingId(null)
                          }}
                        >
                          Save changes
                        </Button>
                      </Inline>
                    </Stack>
                  </Box>
                ) : null}

                {isCancelling ? (
                  <Alert tone="warning" title="Confirm cancellation">
                    <Stack space={2}>
                      <Text variant="caption">{booking.refundPolicy}</Text>
                      <Inline space={2}>
                        <Button
                          size="sm"
                          variant="tertiary"
                          onClick={() => setCancellingId(null)}
                        >
                          Keep booking
                        </Button>
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() => {
                            onCancelBooking?.(booking.id)
                            setCancellingId(null)
                          }}
                        >
                          Confirm cancellation
                        </Button>
                      </Inline>
                    </Stack>
                  </Alert>
                ) : null}

                {booking.status === 'active' && !isEditing && !isCancelling ? (
                  <Inline space={2} className="justify-end">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => startEdit(booking)}
                    >
                      Edit dates / guests
                    </Button>
                    <Button
                      size="sm"
                      variant="tertiary"
                      startIcon={<XCircle aria-hidden="true" className="size-3.5 text-am-danger" />}
                      onClick={() => setCancellingId(booking.id)}
                    >
                      Cancel booking
                    </Button>
                  </Inline>
                ) : null}
              </Stack>
            </Card>
          )
        })}
      </Stack>
    )
  }

  const tabs: TabItem[] = [
    {
      value: 'active',
      label: `Active (${bookings.filter((b) => b.status === 'active').length})`,
      content: renderBookingList(bookings.filter((b) => b.status === 'active')),
    },
    {
      value: 'past',
      label: `Past (${bookings.filter((b) => b.status === 'past').length})`,
      content: renderBookingList(bookings.filter((b) => b.status === 'past')),
    },
    {
      value: 'all',
      label: `All (${bookings.length})`,
      content: renderBookingList(bookings),
    },
  ]

  return (
    <Card className={cn('p-5', className)}>
      <Stack space={3}>
        <Heading level={3} className="text-base font-semibold text-am-foreground">
          My Bookings
        </Heading>
        <Tabs label="Booking history" items={tabs} />
      </Stack>
    </Card>
  )
}
