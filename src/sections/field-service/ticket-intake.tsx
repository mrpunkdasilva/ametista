import { useState } from 'react'
import { Alert } from '../../components/alert/alert'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card } from '../../components/card/card'
import { DatePicker } from '../../components/date-picker/date-picker'
import { FileUpload, type UploadedFileItem } from '../../components/file-upload/file-upload'
import {
  CalendarIcon,
  CarWrenchIcon,
  CheckCircleIcon,
  ClockIcon,
  LayersIcon,
  PhoneIcon,
  SnowflakeIcon,
  StoreIcon,
  SunIcon,
  TruckIcon,
  WifiIcon,
} from '../../components/icon'
import { Input } from '../../components/input/input'
import { MaskedInput } from '../../components/masked-input/masked-input'
import { RadioGroup } from '../../components/radio-group/radio-group'
import { Textarea } from '../../components/textarea/textarea'
import { cn } from '../../lib/cn'
import { Box, Grid, Heading, Inline, Region, Span, Stack, Text } from '../../primitives'

export type EquipmentCategory = 'phone' | 'laptop' | 'hvac' | 'solar' | 'networking'

export type ServiceFulfillmentMode = 'drop-off' | 'field-visit'

export interface SymptomOption {
  id: string
  label: string
  category: EquipmentCategory
}

export interface TicketIntakeSubmission {
  ticketNumber: string
  category: EquipmentCategory
  symptoms: string[]
  serialNumber: string
  faultDescription: string
  attachments: UploadedFileItem[]
  fulfillmentMode: ServiceFulfillmentMode
  visitDate?: string
  timeWindow?: string
  address?: string
  customerName: string
  customerPhone: string
}

export interface SymptomSelectorProps {
  category: EquipmentCategory
  selectedSymptoms: string[]
  onCategoryChange: (category: EquipmentCategory) => void
  onToggleSymptom: (symptomId: string) => void
  symptoms?: readonly SymptomOption[]
  className?: string
}

export interface TicketIntakeFormProps {
  defaultCategory?: EquipmentCategory
  defaultDate?: string
  availableTimeWindows?: readonly string[]
  symptoms?: readonly SymptomOption[]
  onSubmit?: (submission: TicketIntakeSubmission) => void
  className?: string
}

const EQUIPMENT_OPTIONS: ReadonlyArray<{
  id: EquipmentCategory
  label: string
  description: string
  icon: typeof PhoneIcon
}> = [
  { id: 'phone', label: 'Phone', description: 'Screen, battery & board', icon: PhoneIcon },
  { id: 'laptop', label: 'Laptop', description: 'Thermal, SSD & power', icon: LayersIcon },
  { id: 'hvac', label: 'HVAC', description: 'Cooling, gas & compressor', icon: SnowflakeIcon },
  { id: 'solar', label: 'Solar', description: 'Inverters & panels', icon: SunIcon },
  { id: 'networking', label: 'Networking', description: 'Routers, fiber & APs', icon: WifiIcon },
]

const DEFAULT_SYMPTOMS: readonly SymptomOption[] = [
  { id: 'phone-screen', label: 'Cracked or unresponsive screen', category: 'phone' },
  { id: 'phone-battery', label: 'Rapid battery drain / no charge', category: 'phone' },
  { id: 'phone-liquid', label: 'Liquid damage / oxidation', category: 'phone' },
  { id: 'laptop-power', label: 'Will not power on', category: 'laptop' },
  { id: 'laptop-thermal', label: 'Overheating or loud fan', category: 'laptop' },
  { id: 'laptop-keyboard', label: 'Keyboard or trackpad failure', category: 'laptop' },
  { id: 'hvac-cooling', label: 'Not cooling properly', category: 'hvac' },
  { id: 'hvac-leak', label: 'Water leak or ice buildup', category: 'hvac' },
  { id: 'hvac-noise', label: 'Abnormal compressor noise', category: 'hvac' },
  { id: 'solar-inverter', label: 'Inverter fault code', category: 'solar' },
  { id: 'solar-output', label: 'Low energy generation', category: 'solar' },
  { id: 'solar-breaker', label: 'Tripping DC/AC breaker', category: 'solar' },
  { id: 'net-drops', label: 'Frequent connection drops', category: 'networking' },
  { id: 'net-speed', label: 'Slow throughput / high latency', category: 'networking' },
  { id: 'net-los', label: 'Red LOS light on ONT/router', category: 'networking' },
]

const DEFAULT_TIME_WINDOWS = ['08:00 - 10:00', '10:00 - 12:00', '14:00 - 16:00', '16:00 - 18:00']

/**
 * Equipment/service category picker paired with category-filtered symptom toggles.
 */
export function SymptomSelector({
  category,
  selectedSymptoms,
  onCategoryChange,
  onToggleSymptom,
  symptoms = DEFAULT_SYMPTOMS,
  className,
}: SymptomSelectorProps) {
  const visibleSymptoms = symptoms.filter((item) => item.category === category)

  return (
    <Stack space={4} className={className}>
      <Stack space={2}>
        <Text variant="body-small" className="font-medium">
          Equipment or service type
        </Text>
        <Grid columns={{ mobile: 2, tablet: 3, desktop: 3 }} space={3}>
          {EQUIPMENT_OPTIONS.map((option) => {
            const IconComp = option.icon
            const isSelected = category === option.id
            return (
              <Button
                key={option.id}
                type="button"
                variant={isSelected ? 'primary' : 'secondary'}
                aria-pressed={isSelected}
                onClick={() => onCategoryChange(option.id)}
                className="h-auto flex-col items-start gap-1 p-3 text-left"
              >
                <Inline space={2} align="center">
                  <IconComp size="sm" aria-hidden="true" />
                  <Span className="font-semibold">{option.label}</Span>
                </Inline>
                <Span
                  className={cn(
                    'text-xs',
                    isSelected ? 'text-am-primary-fg/90' : 'text-am-muted-fg',
                  )}
                >
                  {option.description}
                </Span>
              </Button>
            )
          })}
        </Grid>
      </Stack>

      <Stack space={2}>
        <Text variant="body-small" className="font-medium">
          Observed symptoms (select all that apply)
        </Text>
        <Inline space={2} wrap>
          {visibleSymptoms.map((symptom) => {
            const isActive = selectedSymptoms.includes(symptom.id)
            return (
              <Button
                key={symptom.id}
                type="button"
                size="sm"
                variant={isActive ? 'primary' : 'secondary'}
                aria-pressed={isActive}
                onClick={() => onToggleSymptom(symptom.id)}
              >
                {symptom.label}
              </Button>
            )
          })}
        </Inline>
      </Stack>
    </Stack>
  )
}

/**
 * Service ticket intake form supporting equipment selection, serial number,
 * photo/video `FileUpload`, and drop-off vs field visit scheduling.
 */
export function TicketIntakeForm({
  defaultCategory = 'phone',
  defaultDate = '2026-06-15',
  availableTimeWindows = DEFAULT_TIME_WINDOWS,
  symptoms = DEFAULT_SYMPTOMS,
  onSubmit,
  className,
}: TicketIntakeFormProps) {
  const [category, setCategory] = useState<EquipmentCategory>(defaultCategory)
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([])
  const [serialNumber, setSerialNumber] = useState('')
  const [faultDescription, setFaultDescription] = useState('')
  const [attachments, setAttachments] = useState<UploadedFileItem[]>([])
  const [fulfillmentMode, setFulfillmentMode] = useState<ServiceFulfillmentMode>('drop-off')
  const [visitDate, setVisitDate] = useState<string | undefined>(defaultDate)
  const [timeWindow, setTimeWindow] = useState<string>(
    availableTimeWindows[0] ?? '08:00 - 10:00',
  )
  const [address, setAddress] = useState('')
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [submittedTicket, setSubmittedTicket] = useState<TicketIntakeSubmission | null>(null)

  const handleCategoryChange = (nextCategory: EquipmentCategory) => {
    setCategory(nextCategory)
    setSelectedSymptoms([])
  }

  const handleToggleSymptom = (symptomId: string) => {
    setSelectedSymptoms((prev) =>
      prev.includes(symptomId) ? prev.filter((id) => id !== symptomId) : [...prev, symptomId],
    )
  }

  const handleSubmit = () => {
    if (!customerName.trim() || !customerPhone.trim()) {
      setErrorMessage('Please provide customer name and contact phone.')
      return
    }
    if (!faultDescription.trim() && selectedSymptoms.length === 0) {
      setErrorMessage('Select at least one symptom or describe the fault.')
      return
    }
    if (fulfillmentMode === 'field-visit' && (!visitDate || !address.trim())) {
      setErrorMessage('Field visits require a scheduled date and service address.')
      return
    }

    setErrorMessage(null)
    const ticketNumber = `OS-${new Date().getFullYear()}-${String(1000 + Math.floor(Math.random() * 8999))}`
    const submission: TicketIntakeSubmission = {
      ticketNumber,
      category,
      symptoms: selectedSymptoms,
      serialNumber: serialNumber.trim(),
      faultDescription: faultDescription.trim(),
      attachments,
      fulfillmentMode,
      visitDate: fulfillmentMode === 'field-visit' ? visitDate : undefined,
      timeWindow: fulfillmentMode === 'field-visit' ? timeWindow : undefined,
      address: fulfillmentMode === 'field-visit' ? address.trim() : undefined,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
    }

    setSubmittedTicket(submission)
    onSubmit?.(submission)
  }

  if (submittedTicket) {
    return (
      <Region aria-label="Service ticket confirmation" className={cn('w-full', className)}>
        <Card>
          <Card.Content className="p-6">
            <Stack space={4}>
              <Inline space={2} align="center">
                <CheckCircleIcon size="md" className="text-am-success" aria-hidden="true" />
                <Heading level={2} className="text-xl font-semibold">
                  Service ticket opened
                </Heading>
                <Badge tone="success">{submittedTicket.ticketNumber}</Badge>
              </Inline>

              <Alert tone="success" title="Request registered">
                We logged your {submittedTicket.category.toUpperCase()} service request for{' '}
                {submittedTicket.customerName}.
                {submittedTicket.fulfillmentMode === 'field-visit' && submittedTicket.visitDate
                  ? ` Field visit scheduled for ${submittedTicket.visitDate} (${submittedTicket.timeWindow}).`
                  : ' You can drop off the equipment at our service desk.'}
              </Alert>

              <Inline space={2} className="justify-end">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    setSubmittedTicket(null)
                    setSelectedSymptoms([])
                    setSerialNumber('')
                    setFaultDescription('')
                    setAttachments([])
                  }}
                >
                  Open another ticket
                </Button>
              </Inline>
            </Stack>
          </Card.Content>
        </Card>
      </Region>
    )
  }

  return (
    <Region aria-label="Open technical support ticket" className={cn('w-full', className)}>
      <Card>
        <Card.Content className="p-6">
          <Stack space={6}>
            <Inline align="center" wrap className="justify-between">
              <Stack space={1}>
                <Inline space={2} align="center">
                  <CarWrenchIcon size="md" className="text-am-primary" aria-hidden="true" />
                  <Heading level={2} className="text-xl font-semibold">
                    Ticket Intake &amp; Diagnostics
                  </Heading>
                </Inline>
                <Text variant="body-small" color="muted">
                  Select the equipment category, describe the issue, and choose drop-off or field
                  visit.
                </Text>
              </Stack>
              <Badge tone="neutral">Step 1 of 1</Badge>
            </Inline>

            {errorMessage && (
              <Alert tone="danger" title="Missing information">
                {errorMessage}
              </Alert>
            )}

            <SymptomSelector
              category={category}
              selectedSymptoms={selectedSymptoms}
              onCategoryChange={handleCategoryChange}
              onToggleSymptom={handleToggleSymptom}
              symptoms={symptoms}
            />

            <Grid columns={{ mobile: 1, tablet: 2 }} space={4}>
              <Input
                label="Serial number / Asset tag"
                placeholder="e.g. SN-99482-AC"
                value={serialNumber}
                onChange={(e) => setSerialNumber(e.target.value)}
                hint="Optional for initial triage, required for warranty validation."
              />
              <Input
                label="Customer full name"
                placeholder="e.g. Lucas Ferreira"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
              />
              <MaskedInput
                label="Contact phone"
                mask="phone"
                required
                value={customerPhone}
                onValueChange={(masked) => setCustomerPhone(masked)}
              />
            </Grid>

            <Textarea
              label="Fault description"
              placeholder="Describe when the issue started, error codes, or recent impacts..."
              rows={3}
              value={faultDescription}
              onChange={(e) => setFaultDescription(e.target.value)}
            />

            <FileUpload
              label="Photos or video of the issue"
              accept="image/*,video/*"
              multiple
              maxFiles={4}
              files={attachments}
              onFilesChange={setAttachments}
              dropzoneTitle="Attach equipment photos or short video"
              dropzoneDescription="Supports PNG, JPG, MP4 up to 4 files"
            />

            <Stack space={4}>
              <RadioGroup
                label="Service fulfillment mode"
                orientation="horizontal"
                variant="card"
                value={fulfillmentMode}
                onValueChange={(val) => setFulfillmentMode(val as ServiceFulfillmentMode)}
                options={[
                  {
                    value: 'drop-off',
                    label: (
                      <Inline space={2} align="center">
                        <StoreIcon size="sm" aria-hidden="true" />
                        <Span className="font-medium">Drop off at store</Span>
                      </Inline>
                    ),
                    description: 'Bring equipment directly to the repair bench',
                  },
                  {
                    value: 'field-visit',
                    label: (
                      <Inline space={2} align="center">
                        <TruckIcon size="sm" aria-hidden="true" />
                        <Span className="font-medium">Schedule field visit</Span>
                      </Inline>
                    ),
                    description: 'Technician dispatched to your address',
                  },
                ]}
              />

              {fulfillmentMode === 'field-visit' && (
                <Box background="muted" padding={4} radius="md" border>
                  <Stack space={4}>
                    <Inline space={2} align="center">
                      <CalendarIcon size="sm" className="text-am-primary" aria-hidden="true" />
                      <Text variant="body-small" className="font-semibold">
                        Field Visit Window
                      </Text>
                    </Inline>
                    <Grid columns={{ mobile: 1, tablet: 2 }} space={4}>
                      <DatePicker
                        label="Preferred visit date"
                        required
                        value={visitDate}
                        onChange={setVisitDate}
                      />
                      <Input
                        label="Service address"
                        required
                        placeholder="Street, number, neighborhood"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                      />
                    </Grid>
                    <Stack space={2}>
                      <Inline space={2} align="center">
                        <ClockIcon size="sm" aria-hidden="true" />
                        <Text variant="body-small" className="font-medium">
                          Time window
                        </Text>
                      </Inline>
                      <Inline space={2} wrap>
                        {availableTimeWindows.map((win) => (
                          <Button
                            key={win}
                            type="button"
                            size="sm"
                            variant={timeWindow === win ? 'primary' : 'secondary'}
                            aria-pressed={timeWindow === win}
                            onClick={() => setTimeWindow(win)}
                          >
                            {win}
                          </Button>
                        ))}
                      </Inline>
                    </Stack>
                  </Stack>
                </Box>
              )}
            </Stack>

            <Inline className="justify-end">
              <Button type="button" variant="primary" onClick={handleSubmit}>
                Submit service ticket
              </Button>
            </Inline>
          </Stack>
        </Card.Content>
      </Card>
    </Region>
  )
}
