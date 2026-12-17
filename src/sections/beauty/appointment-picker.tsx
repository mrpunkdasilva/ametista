import {
  BellPlus,
  CalendarPlus,
  CheckCircle2,
  Clock,
  Globe,
  RefreshCw,
  Tag,
  XCircle,
} from 'lucide-react'
import { useState } from 'react'
import { Alert } from '../../components/alert/alert'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card } from '../../components/card/card'
import { Checkbox } from '../../components/checkbox/checkbox'
import { CopyButton } from '../../components/copy-button/copy-button'
import { DatePicker } from '../../components/date-picker/date-picker'
import { Divider } from '../../components/divider/divider'
import { Input } from '../../components/input/input'
import { MaskedInput } from '../../components/masked-input/masked-input'
import { RadioGroup } from '../../components/radio-group/radio-group'
import { Select, type SelectOption } from '../../components/select/select'
import { Tabs } from '../../components/tabs/tabs'
import { Textarea } from '../../components/textarea/textarea'
import { Timeline, type TimelineItem } from '../../components/timeline/timeline'
import { cn } from '../../lib/cn'
import { Box, Grid, Heading, Inline, Region, Span, Stack, Text } from '../../primitives'

export type SlotPeriod = 'morning' | 'afternoon' | 'evening'

export interface AppointmentSlot {
  id: string
  time: string
  period: SlotPeriod
  available: boolean
  offPeakDiscountLabel?: string
}

export interface WaitlistSubmission {
  date?: string
  preferredPeriod: SlotPeriod
  contact: string
}

export interface AppointmentSlotPickerProps {
  /** Selected date in ISO YYYY-MM-DD format. */
  selectedDate?: string
  /** Callback when date changes. */
  onDateChange?: (date?: string) => void
  /** Minimum selectable date. */
  minDate?: string
  /** Maximum selectable date. */
  maxDate?: string
  /** Selected timezone identifier. */
  timezone?: string
  /** Callback when timezone changes. */
  onTimezoneChange?: (timezone: string) => void
  /** Available timezones. */
  timezones?: readonly SelectOption[]
  /** Available slots for the chosen date. */
  slots: readonly AppointmentSlot[]
  /** Currently selected slot ID. */
  selectedSlotId?: string
  /** Callback when a slot is picked. */
  onSelectSlot?: (slot: AppointmentSlot) => void
  /** Callback when user joins the waitlist. */
  onJoinWaitlist?: (submission: WaitlistSubmission) => void
  className?: string
}

const DEFAULT_TIMEZONES: readonly SelectOption[] = [
  { label: 'America/Sao_Paulo (BRT)', value: 'America/Sao_Paulo' },
  { label: 'America/New_York (EST)', value: 'America/New_York' },
  { label: 'Europe/Lisbon (WET)', value: 'Europe/Lisbon' },
  { label: 'UTC', value: 'UTC' },
]

const PERIOD_LABELS: Record<SlotPeriod, string> = {
  morning: 'Morning',
  afternoon: 'Afternoon',
  evening: 'Evening',
}

/**
 * Appointment slot picker with DatePicker, timezone selector, Morning/Afternoon/Evening
 * shift tabs, off-peak discount badges, conflict blocking, and waitlist signup.
 */
export function AppointmentSlotPicker({
  selectedDate,
  onDateChange,
  minDate,
  maxDate,
  timezone = 'America/Sao_Paulo',
  onTimezoneChange,
  timezones = DEFAULT_TIMEZONES,
  slots,
  selectedSlotId,
  onSelectSlot,
  onJoinWaitlist,
  className,
}: AppointmentSlotPickerProps) {
  const [internalDate, setInternalDate] = useState<string | undefined>(selectedDate)
  const [internalTimezone, setInternalTimezone] = useState(timezone)
  const [internalSlotId, setInternalSlotId] = useState<string | undefined>(selectedSlotId)
  const [showWaitlist, setShowWaitlist] = useState(false)
  const [waitlistPeriod, setWaitlistPeriod] = useState<SlotPeriod>('afternoon')
  const [waitlistContact, setWaitlistContact] = useState('')
  const [waitlistJoined, setWaitlistJoined] = useState(false)

  const currentDate = selectedDate !== undefined ? selectedDate : internalDate
  const currentTimezone = onTimezoneChange ? timezone : internalTimezone
  const currentSlotId = selectedSlotId !== undefined ? selectedSlotId : internalSlotId

  const renderSlotGrid = (period: SlotPeriod) => {
    const periodSlots = slots.filter((slot) => slot.period === period)
    if (periodSlots.length === 0) {
      return (
        <Box className="py-4">
          <Text variant="body-small" color="muted">
            No slots configured for {PERIOD_LABELS[period].toLowerCase()}.
          </Text>
        </Box>
      )
    }

    return (
      <Grid columns={{ mobile: 2, tablet: 3, desktop: 4 }} space={3} className="pt-4">
        {periodSlots.map((slot) => {
          const isSelected = currentSlotId === slot.id
          return (
            <Button
              key={slot.id}
              variant={isSelected ? 'primary' : 'secondary'}
              size="md"
              disabled={!slot.available}
              aria-pressed={isSelected}
              onClick={() => {
                if (selectedSlotId === undefined) setInternalSlotId(slot.id)
                onSelectSlot?.(slot)
              }}
              className="flex h-auto flex-col items-center gap-1 py-2.5"
            >
              <Inline space={1.5} align="center">
                <Clock aria-hidden="true" className="size-3.5" />
                <Span className="font-semibold">{slot.time}</Span>
              </Inline>
              {slot.offPeakDiscountLabel ? (
                <Badge tone="success" appearance="solid">
                  {slot.offPeakDiscountLabel}
                </Badge>
              ) : null}
            </Button>
          )
        })}
      </Grid>
    )
  }

  return (
    <Region aria-label="Appointment date and time picker" className={cn('w-full', className)}>
      <Card variant="elevated">
        <Card.Content className="p-5 sm:p-6">
          <Stack space={5}>
            <Grid columns={{ mobile: 1, tablet: 2 }} space={4}>
              <DatePicker
                label="Appointment date"
                value={currentDate}
                minDate={minDate}
                maxDate={maxDate}
                onChange={(next) => {
                  if (selectedDate === undefined) setInternalDate(next)
                  onDateChange?.(next)
                }}
              />
              <Select
                label="Timezone"
                options={timezones}
                value={currentTimezone}
                onValueChange={(next) => {
                  if (!next) return
                  if (!onTimezoneChange) setInternalTimezone(next)
                  onTimezoneChange?.(next)
                }}
              />
            </Grid>

            <Inline space={2} align="center" className="text-xs text-am-muted">
              <Globe aria-hidden="true" className="size-3.5" />
              <Span>Showing times in {currentTimezone}</Span>
            </Inline>

            <Tabs
              label="Appointment shifts"
              items={[
                {
                  value: 'morning',
                  label: 'Morning',
                  content: renderSlotGrid('morning'),
                },
                {
                  value: 'afternoon',
                  label: 'Afternoon',
                  content: renderSlotGrid('afternoon'),
                },
                {
                  value: 'evening',
                  label: 'Evening',
                  content: renderSlotGrid('evening'),
                },
              ]}
            />

            <Divider />

            <Stack space={3}>
              <Box className="flex flex-wrap items-center justify-between gap-3">
                <Text variant="body-small" color="muted">
                  Didn&apos;t find your ideal time? Get notified automatically if a slot opens up.
                </Text>
                <Button
                  size="sm"
                  variant="secondary"
                  aria-expanded={showWaitlist}
                  onClick={() => setShowWaitlist((prev) => !prev)}
                  startIcon={<BellPlus aria-hidden="true" className="size-4" />}
                >
                  Join waitlist
                </Button>
              </Box>

              {showWaitlist ? (
                <Card variant="filled">
                  <Card.Content className="p-4">
                    <Stack space={3}>
                      <Grid columns={{ mobile: 1, tablet: 2 }} space={3}>
                        <Select
                          label="Preferred shift"
                          options={[
                            { label: 'Morning', value: 'morning' },
                            { label: 'Afternoon', value: 'afternoon' },
                            { label: 'Evening', value: 'evening' },
                          ]}
                          value={waitlistPeriod}
                          onValueChange={(val) =>
                            setWaitlistPeriod((val as SlotPeriod) ?? 'afternoon')
                          }
                        />
                        <MaskedInput
                          label="WhatsApp for cancellation alert"
                          mask="phone"
                          placeholder="(11) 99999-9999"
                          value={waitlistContact}
                          onChange={(e) => setWaitlistContact(e.target.value)}
                        />
                      </Grid>
                      <Inline space={2} className="w-full justify-end">
                        <Button
                          size="sm"
                          variant="primary"
                          disabled={!waitlistContact.trim()}
                          onClick={() => {
                            onJoinWaitlist?.({
                              date: currentDate,
                              preferredPeriod: waitlistPeriod,
                              contact: waitlistContact,
                            })
                            setWaitlistJoined(true)
                          }}
                        >
                          Confirm waitlist alert
                        </Button>
                      </Inline>
                      {waitlistJoined ? (
                        <Alert
                          tone="success"
                          title="Waitlist alert active"
                        >
                          We will message you on WhatsApp as soon as a matching cancellation occurs.
                        </Alert>
                      ) : null}
                    </Stack>
                  </Card.Content>
                </Card>
              ) : null}
            </Stack>
          </Stack>
        </Card.Content>
      </Card>
    </Region>
  )
}

export type BeautyPaymentMethod = 'salon' | 'pix-deposit' | 'card-online' | 'package-balance'
export type BookingLifecycleStatus = 'scheduled' | 'confirmed' | 'in-service' | 'completed'

export interface BookingConfirmationData {
  clientName: string
  whatsapp: string
  email: string
  technicalNotes: string
  paymentMethod: BeautyPaymentMethod
  couponCode?: string
  acceptedPolicy: boolean
}

export interface BookingConfirmationProps {
  /** Summary of booked services. */
  serviceSummary: string
  /** Formatted appointment date and time. */
  appointmentDateTime: string
  /** Specialist name. */
  professionalName: string
  /** Formatted total amount. */
  totalLabel: string
  /** Optional Pix deposit copy-paste payload. */
  pixCopyPasteCode?: string
  /** Formatted Pix deposit amount. */
  pixDepositLabel?: string
  /** Current lifecycle status. */
  status?: BookingLifecycleStatus
  /** Whether the booking is already confirmed (renders confirmation view). */
  confirmed?: boolean
  /** Callback when the user submits the booking form. */
  onConfirmBooking?: (data: BookingConfirmationData) => void
  /** Callback when applying a coupon or gift card. */
  onApplyCoupon?: (code: string) => void
  /** Callback when exporting the .ics calendar invite. */
  onExportIcs?: () => void
  /** Callback when rescheduling. */
  onReschedule?: () => void
  /** Callback when canceling. */
  onCancel?: () => void
  className?: string
}

/**
 * Booking confirmation form and post-booking summary with WhatsApp MaskedInput,
 * Pix deposit CopyButton, .ics calendar export, lifecycle Timeline, and reschedule/cancel actions.
 */
export function BookingConfirmation({
  serviceSummary,
  appointmentDateTime,
  professionalName,
  totalLabel,
  pixCopyPasteCode = '00020126580014BR.GOV.BCB.PIX0136beauty-salon-deposit-pix5204000053039865802BR5913AmetistaBeauty6009SAO PAULO62070503***6304ABCD',
  pixDepositLabel = '$25.00',
  status = 'confirmed',
  confirmed = false,
  onConfirmBooking,
  onApplyCoupon,
  onExportIcs,
  onReschedule,
  onCancel,
  className,
}: BookingConfirmationProps) {
  const [clientName, setClientName] = useState('')
  const [whatsapp, setWhatsapp] = useState('')
  const [email, setEmail] = useState('')
  const [technicalNotes, setTechnicalNotes] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<BeautyPaymentMethod>('pix-deposit')
  const [couponCode, setCouponCode] = useState('')
  const [acceptedPolicy, setAcceptedPolicy] = useState(false)
  const [isConfirmed, setIsConfirmed] = useState(confirmed)

  const showConfirmedView = confirmed || isConfirmed

  const timelineItems: TimelineItem[] = [
    {
      id: 'scheduled',
      title: 'Scheduled',
      description: 'Slot reserved in the studio calendar.',
      status: status === 'scheduled' ? 'current' : 'completed',
    },
    {
      id: 'confirmed',
      title: 'Confirmed',
      description: 'Deposit or policy verified.',
      status:
        status === 'confirmed'
          ? 'current'
          : status === 'in-service' || status === 'completed'
            ? 'completed'
            : 'upcoming',
    },
    {
      id: 'in-service',
      title: 'In Service',
      description: `Care in progress with ${professionalName}.`,
      status:
        status === 'in-service'
          ? 'current'
          : status === 'completed'
            ? 'completed'
            : 'upcoming',
    },
    {
      id: 'completed',
      title: 'Completed',
      description: 'Session finished and ready for feedback.',
      status: status === 'completed' ? 'completed' : 'upcoming',
    },
  ]

  const whatsappSummary = `Booking Confirmed: ${serviceSummary} with ${professionalName} on ${appointmentDateTime}. Total: ${totalLabel}.`

  const handleSubmit = () => {
    if (!clientName.trim() || !whatsapp.trim() || !acceptedPolicy) return
    onConfirmBooking?.({
      clientName,
      whatsapp,
      email,
      technicalNotes,
      paymentMethod,
      couponCode: couponCode.trim() || undefined,
      acceptedPolicy,
    })
    setIsConfirmed(true)
  }

  return (
    <Region aria-label="Booking confirmation" className={cn('w-full', className)}>
      <Card variant="elevated">
        <Card.Content className="p-5 sm:p-6">
          {showConfirmedView ? (
            <Stack space={5}>
              <Alert
                tone="success"
                title="Appointment confirmed"
              >
                {serviceSummary} • {appointmentDateTime} with {professionalName}
              </Alert>

              <Timeline items={timelineItems} variant="compact" />

              <Box className="rounded-am-md border border-am-border bg-am-surface-muted p-4">
                <Stack space={2}>
                  <Text variant="caption" color="muted" className="font-medium">
                    WhatsApp-ready summary
                  </Text>
                  <Text variant="body-small">{whatsappSummary}</Text>
                  <Inline space={2} wrap>
                    <CopyButton value={whatsappSummary} label="Copy WhatsApp summary" />
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={onExportIcs}
                      startIcon={<CalendarPlus aria-hidden="true" className="size-4" />}
                    >
                      Export .ics
                    </Button>
                  </Inline>
                </Stack>
              </Box>

              <Inline space={3} wrap className="w-full justify-end">
                <Button
                  size="md"
                  variant="secondary"
                  onClick={onReschedule}
                  startIcon={<RefreshCw aria-hidden="true" className="size-4" />}
                >
                  Reschedule
                </Button>
                <Button
                  size="md"
                  variant="tertiary"
                  onClick={onCancel}
                  startIcon={<XCircle aria-hidden="true" className="size-4 text-am-danger" />}
                >
                  Cancel within policy
                </Button>
              </Inline>
            </Stack>
          ) : (
            <Stack space={5}>
              <Stack space={1}>
                <Heading level={2} className="text-lg font-semibold text-am-foreground">
                  Complete Your Booking
                </Heading>
                <Text variant="body-small" color="muted">
                  {serviceSummary} • {appointmentDateTime} • {professionalName} ({totalLabel})
                </Text>
              </Stack>

              <Grid columns={{ mobile: 1, desktop: 3 }} space={4}>
                <Input
                  label="Full name"
                  required
                  placeholder="e.g. Marina Silva"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                />
                <MaskedInput
                  label="WhatsApp"
                  required
                  mask="phone"
                  placeholder="(11) 99999-9999"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                />
                <Input
                  label="Email"
                  type="email"
                  placeholder="marina@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </Grid>

              <Textarea
                label="Technical & comfort notes"
                placeholder="e.g. Chemically treated hair, sensitive skin, or quiet appointment preference"
                value={technicalNotes}
                onChange={(e) => setTechnicalNotes(e.target.value)}
              />

              <Box className="flex flex-col gap-2 sm:flex-row sm:items-end">
                <Box className="flex-1">
                  <Input
                    label="Coupon or Gift Card code"
                    placeholder="e.g. GLOW15"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    prefix={<Tag aria-hidden="true" className="size-4 text-am-muted" />}
                  />
                </Box>
                <Button
                  variant="secondary"
                  size="md"
                  disabled={!couponCode.trim()}
                  onClick={() => onApplyCoupon?.(couponCode.trim())}
                >
                  Apply code
                </Button>
              </Box>

              <RadioGroup
                label="Payment method"
                variant="card"
                value={paymentMethod}
                onValueChange={(val) => setPaymentMethod(val as BeautyPaymentMethod)}
                options={[
                  {
                    value: 'pix-deposit',
                    label: `Pix Reservation Deposit (${pixDepositLabel})`,
                    description: 'Instant confirmation with Pix copy-and-paste.',
                  },
                  {
                    value: 'salon',
                    label: 'Pay at the salon',
                    description: 'Settle via card, Pix, or cash after your session.',
                  },
                  {
                    value: 'card-online',
                    label: 'Online credit card',
                    description: 'Pre-authorized online payment.',
                  },
                  {
                    value: 'package-balance',
                    label: 'Session package / Club balance',
                    description: 'Deduct 1 session credit from your active plan.',
                  },
                ]}
              />

              {paymentMethod === 'pix-deposit' ? (
                <Box className="rounded-am-md border border-am-border bg-am-surface-muted p-4">
                  <Stack space={2}>
                    <Text variant="caption" className="font-semibold text-am-foreground">
                      Pix Copy &amp; Paste ({pixDepositLabel})
                    </Text>
                    <Text variant="caption" color="muted" className="break-all font-mono">
                      {pixCopyPasteCode}
                    </Text>
                    <Box>
                      <CopyButton value={pixCopyPasteCode} label="Copy Pix code" />
                    </Box>
                  </Stack>
                </Box>
              ) : null}

              <Checkbox
                label="I accept the cancellation & no-show policy (free reschedule up to 24h before the session)."
                checked={acceptedPolicy}
                onChange={(e) => setAcceptedPolicy(e.target.checked)}
              />

              <Inline className="w-full justify-end">
                <Button
                  size="lg"
                  variant="primary"
                  disabled={!clientName.trim() || !whatsapp.trim() || !acceptedPolicy}
                  onClick={handleSubmit}
                  startIcon={<CheckCircle2 aria-hidden="true" className="size-4" />}
                >
                  Confirm Booking
                </Button>
              </Inline>
            </Stack>
          )}
        </Card.Content>
      </Card>
    </Region>
  )
}
