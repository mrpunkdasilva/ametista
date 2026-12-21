import { useId, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { Alert } from '../../components/alert/alert'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card } from '../../components/card/card'
import { DataCard } from '../../components/data-card/data-card'
import { Divider } from '../../components/divider/divider'
import { EmptyState } from '../../components/empty-state/empty-state'
import {
  AlertTriangleIcon,
  BagIcon,
  BedDoubleIcon,
  CalendarIcon,
  CheckCircleIcon,
  CheckIcon,
  ClockIcon,
  CopyIcon,
  DropletIcon,
  HeartPulseIcon,
  MinusIcon,
  PawPrintIcon,
  PhoneIcon,
  PillIcon,
  PlusIcon,
  QrCodeIcon,
  ReceiptIcon,
  RotateCcwIcon,
  ScissorsIcon,
  SearchIcon,
  SendIcon,
  ShieldAlertIcon,
  ShieldCheckIcon,
  SparklesIcon,
  StethoscopeIcon,
  TrashIcon,
  UserIcon,
  WhatsAppIcon,
} from '../../components/icon'
import { Input } from '../../components/input/input'
import { Progress } from '../../components/progress/progress'
import { Select, type SelectOption } from '../../components/select/select'
import { Tabs, type TabItem } from '../../components/tabs/tabs'
import {
  Timeline,
  type TimelineItem,
  type TimelineStatus,
} from '../../components/timeline/timeline'
import {
  buildPetCareVisitSummary,
  buildPetCareWhatsAppUrl,
  buildPetCheckInPayload,
  buildPetGuardianAlertMessage,
  calculatePetCareTotal,
  formatMicrochipId,
  formatPetCareCurrency,
  formatPetPassCode,
  formatPetWeight,
  groomingStageMeta,
  petServiceCategoryMeta,
  petSizeMeta,
  petSpeciesMeta,
  vaccineStatusMeta,
  vetTriageMeta,
  type GroomingStageStatus,
  type PetCareCurrency,
  type PetCareVisitSummary,
  type PetProfile,
  type PetServiceCategory,
  type PetServiceLineItem,
  type PetSizeCategory,
  type PetSpecies,
  type VaccineRecord,
  type VaccineStatus,
  type VetTriageLevel,
} from '../../domains/pet-care'
import { cn } from '../../lib/cn'
import {
  Box,
  DescriptionDetails,
  DescriptionList,
  DescriptionTerm,
  Grid,
  Heading,
  Inline,
  Span,
  Stack,
  Text,
} from '../../primitives'

export interface PetCheckInSubmission {
  passCode: string
  pet: PetProfile
  category: PetServiceCategory
  triageLevel: VetTriageLevel
  payloadJson: string
}

export interface PetCheckInAndTriageSectionProps {
  clinicName?: string
  initialPet?: Partial<PetProfile>
  presetPets?: readonly PetProfile[]
  defaultPassCode?: string
  defaultCategory?: PetServiceCategory
  defaultTriageLevel?: VetTriageLevel
  onSubmitCheckIn?: (submission: PetCheckInSubmission) => void
  className?: string
}

export interface GroomingBoardAndCareTrackerProps {
  pet: PetProfile
  clinicName?: string
  initialStage?: GroomingStageStatus
  stageTimestamps?: Partial<Record<GroomingStageStatus, string>>
  vaccines: readonly VaccineRecord[]
  defaultTab?: 'grooming' | 'vaccines'
  onStageChange?: (stage: GroomingStageStatus) => void
  onNotifyGuardian?: (payload: {
    message: string
    whatsappUrl: string
    stage: GroomingStageStatus
  }) => void
  className?: string
}

export interface PetServiceCatalogItem {
  id: string
  category: PetServiceCategory
  name: string
  description: string
  unitPrice: number
  durationLabel?: string
}

export interface PetServiceCatalogAndCheckoutProps {
  pet: PetProfile
  passCode?: string
  groomingStage?: GroomingStageStatus
  triageLevel?: VetTriageLevel
  catalog: readonly PetServiceCatalogItem[]
  initialItems?: readonly PetServiceLineItem[]
  defaultCurrency?: PetCareCurrency
  onCheckout?: (summary: PetCareVisitSummary, items: readonly PetServiceLineItem[]) => void
  className?: string
}

const DEFAULT_PET_PROFILE: PetProfile = {
  microchipId: '985112004567890',
  name: 'Biscoito',
  species: 'dog',
  size: 'medium',
  breed: 'Mixed Breed',
  weightKg: 14.2,
  guardianName: 'Camila Rocha',
  guardianPhone: '(11) 98888-1234',
}

const SPECIES_OPTIONS: readonly SelectOption[] = (Object.keys(petSpeciesMeta) as PetSpecies[]).map(
  (species) => ({
    value: species,
    label: petSpeciesMeta[species].label,
  }),
)

const SIZE_OPTIONS: readonly SelectOption[] = (Object.keys(petSizeMeta) as PetSizeCategory[]).map(
  (size) => ({
    value: size,
    label: `${petSizeMeta[size].label} (${petSizeMeta[size].weightRangeKg})`,
  }),
)

const SERVICE_CATEGORY_OPTIONS: readonly SelectOption[] = (
  Object.keys(petServiceCategoryMeta) as PetServiceCategory[]
).map((category) => ({
  value: category,
  label: petServiceCategoryMeta[category].label,
}))

const TRIAGE_ORDER: readonly VetTriageLevel[] = ['routine', 'priority', 'urgent', 'emergency']

const GROOMING_STAGE_ORDER: readonly GroomingStageStatus[] = (
  Object.keys(groomingStageMeta) as GroomingStageStatus[]
).sort((a, b) => groomingStageMeta[a].stepOrder - groomingStageMeta[b].stepOrder)

const VACCINE_FILTERS: readonly { value: 'all' | VaccineStatus; label: string }[] = [
  { value: 'all', label: 'All vaccines' },
  { value: 'up-to-date', label: vaccineStatusMeta['up-to-date'].label },
  { value: 'due-soon', label: vaccineStatusMeta['due-soon'].label },
  { value: 'overdue', label: vaccineStatusMeta.overdue.label },
]

const CATEGORY_ICONS: Record<PetServiceCategory, ReactNode> = {
  veterinary: <StethoscopeIcon aria-hidden="true" className="size-4" />,
  grooming: <ScissorsIcon aria-hidden="true" className="size-4" />,
  boarding: <BedDoubleIcon aria-hidden="true" className="size-4" />,
  daycare: <SparklesIcon aria-hidden="true" className="size-4" />,
  'pet-shop': <BagIcon aria-hidden="true" className="size-4" />,
}

const GROOMING_STAGE_DESCRIPTIONS: Record<GroomingStageStatus, string> = {
  'checked-in': 'Coat inspection, temperament check, and kennel tag assignment.',
  bath: 'Warm hydro-bath with species-safe shampoo and skin soothing rinse.',
  drying: 'Low-noise warm air drying and gentle undercoat de-shedding.',
  styling: 'Breed-standard trim, nail clipping, and ear hygiene check.',
  'ready-for-pickup': 'Final coat finish verified; ready at the reception lounge.',
}

function formatTriageWaitLabel(maxWaitMinutes: number): string {
  return maxWaitMinutes === 0 ? 'Immediate' : `<= ${maxWaitMinutes} min`
}

function resolveCurrencyLocale(currency: PetCareCurrency): string {
  return currency === 'BRL' ? 'pt-BR' : 'en-US'
}

/**
 * Interactive clinic & grooming intake section with pet profile presets,
 * ISO microchip formatting, veterinary triage SLA selection, and structured pass output.
 */
export function PetCheckInAndTriageSection({
  clinicName = 'Ametista Vet & Spa',
  initialPet,
  presetPets,
  defaultPassCode = 'PET-4092',
  defaultCategory = 'veterinary',
  defaultTriageLevel = 'routine',
  onSubmitCheckIn,
  className,
}: PetCheckInAndTriageSectionProps) {
  const headingId = useId()
  const triageGroupId = useId()
  const resolvedInitial = useMemo(() => ({ ...DEFAULT_PET_PROFILE, ...initialPet }), [initialPet])

  const [passCode, setPassCode] = useState(() => formatPetPassCode(defaultPassCode))
  const [name, setName] = useState(resolvedInitial.name)
  const [species, setSpecies] = useState<PetSpecies>(resolvedInitial.species)
  const [size, setSize] = useState<PetSizeCategory>(resolvedInitial.size)
  const [breed, setBreed] = useState(resolvedInitial.breed)
  const [weightInput, setWeightInput] = useState(String(resolvedInitial.weightKg))
  const [microchipInput, setMicrochipInput] = useState(resolvedInitial.microchipId)
  const [guardianName, setGuardianName] = useState(resolvedInitial.guardianName)
  const [guardianPhone, setGuardianPhone] = useState(resolvedInitial.guardianPhone)
  const [category, setCategory] = useState<PetServiceCategory>(defaultCategory)
  const [triageLevel, setTriageLevel] = useState<VetTriageLevel>(defaultTriageLevel)
  const [errors, setErrors] = useState<{ petName?: string; guardianName?: string }>({})
  const [copiedPayload, setCopiedPayload] = useState(false)
  const [submittedPass, setSubmittedPass] = useState<PetCheckInSubmission | null>(null)

  const numericWeight = Number.parseFloat(weightInput)
  const safeWeightKg = Number.isFinite(numericWeight) && numericWeight > 0 ? numericWeight : 0
  const formattedMicrochip = formatMicrochipId(microchipInput)
  const formattedPass = formatPetPassCode(passCode) || 'PENDING'

  const activePet: PetProfile = useMemo(
    () => ({
      microchipId: microchipInput,
      name: name.trim(),
      species,
      size,
      breed: breed.trim() || 'Mixed Breed',
      weightKg: safeWeightKg,
      guardianName: guardianName.trim(),
      guardianPhone: guardianPhone.trim(),
    }),
    [breed, guardianName, guardianPhone, microchipInput, name, safeWeightKg, size, species],
  )

  const passPayloadJson = useMemo(
    () =>
      buildPetCheckInPayload({
        passCode: formattedPass,
        pet: activePet,
        category,
        triageLevel,
      }),
    [activePet, category, formattedPass, triageLevel],
  )

  const speciesMeta = petSpeciesMeta[species]
  const sizeMeta = petSizeMeta[size]
  const categoryMeta = petServiceCategoryMeta[category]
  const triageMeta = vetTriageMeta[triageLevel]

  function applyPreset(preset: PetProfile) {
    setName(preset.name)
    setSpecies(preset.species)
    setSize(preset.size)
    setBreed(preset.breed)
    setWeightInput(String(preset.weightKg))
    setMicrochipInput(preset.microchipId)
    setGuardianName(preset.guardianName)
    setGuardianPhone(preset.guardianPhone)
    setErrors({})
    setSubmittedPass(null)
  }

  async function handleCopyPayload() {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(passPayloadJson).catch(() => undefined)
    }
    setCopiedPayload(true)
    setTimeout(() => setCopiedPayload(false), 1800)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const nextErrors: { petName?: string; guardianName?: string } = {}
    if (!name.trim()) {
      nextErrors.petName = 'Enter the pet name before registering check-in.'
    }
    if (!guardianName.trim()) {
      nextErrors.guardianName = 'Enter the guardian name for clinic communication.'
    }

    if (nextErrors.petName || nextErrors.guardianName) {
      setErrors(nextErrors)
      setSubmittedPass(null)
      return
    }

    setErrors({})
    const submission: PetCheckInSubmission = {
      passCode: formattedPass,
      pet: activePet,
      category,
      triageLevel,
      payloadJson: passPayloadJson,
    }
    setSubmittedPass(submission)
    onSubmitCheckIn?.(submission)
  }

  return (
    <section
      aria-labelledby={headingId}
      className={cn(
        'rounded-am-lg border border-am-border bg-am-surface p-5 shadow-am-sm sm:p-6',
        className,
      )}
    >
      <Stack space={6}>
        <header className="flex flex-col gap-3 border-b border-am-border pb-4 sm:flex-row sm:items-start sm:justify-between">
          <Stack space={1}>
            <Inline space={2} align="center">
              <Badge tone="primary">
                <PawPrintIcon aria-hidden="true" className="size-3.5" />
                {clinicName}
              </Badge>
              <Badge tone={triageMeta.tone}>{triageMeta.label}</Badge>
            </Inline>
            <Heading level={2} id={headingId}>
              Pet Check-In & Clinical Triage
            </Heading>
            <Text variant="body-small" color="muted">
              Register patient intake, verify microchip formatting, and assign triage priority with
              transparent wait expectations.
            </Text>
          </Stack>
        </header>

        <Grid columns={{ mobile: 1, tablet: 2, desktop: 4 }} space={4}>
          <DataCard
            title="Check-In Pass"
            value={formattedPass}
            headingLevel="h3"
            variant="filled"
            size="sm"
            icon={<QrCodeIcon className="size-4" />}
            description={categoryMeta.label}
            optimizeOffscreen
          />
          <DataCard
            title="ISO Microchip"
            value={formattedMicrochip || 'Pending'}
            headingLevel="h3"
            variant="filled"
            size="sm"
            icon={<ShieldCheckIcon className="size-4" />}
            description={speciesMeta.label}
            optimizeOffscreen
          />
          <DataCard
            title="Clinical Weight"
            value={formatPetWeight(safeWeightKg)}
            headingLevel="h3"
            variant="filled"
            size="sm"
            icon={<HeartPulseIcon className="size-4" />}
            badge={<Badge tone={sizeMeta.tone}>{sizeMeta.label}</Badge>}
            description={sizeMeta.weightRangeKg}
            optimizeOffscreen
          />
          <DataCard
            title="Triage Wait SLA"
            value={formatTriageWaitLabel(triageMeta.maxWaitMinutes)}
            headingLevel="h3"
            variant="filled"
            size="sm"
            icon={<ClockIcon className="size-4" />}
            badge={<Badge tone={triageMeta.tone}>{triageMeta.label}</Badge>}
            description={triageMeta.description}
            optimizeOffscreen
          />
        </Grid>

        {presetPets && presetPets.length > 0 ? (
          <Stack space={2}>
            <Text variant="body-small" color="muted" className="font-medium">
              Quick-load patient profile
            </Text>
            <Inline space={2} wrap>
              {presetPets.map((preset) => {
                const isSelected =
                  preset.microchipId === microchipInput && preset.name === name.trim()
                return (
                  <Button
                    key={preset.microchipId}
                    variant={isSelected ? 'primary' : 'secondary'}
                    size="sm"
                    aria-pressed={isSelected}
                    className="min-h-9 motion-safe:transition-colors"
                    onClick={() => applyPreset(preset)}
                  >
                    {preset.name} · {petSpeciesMeta[preset.species].label}
                  </Button>
                )
              })}
            </Inline>
          </Stack>
        ) : null}

        <Grid columns={{ mobile: 1, tablet: 1, desktop: 12 }} space={6}>
          <Box className="lg:col-span-7">
            <form noValidate onSubmit={handleSubmit} className="space-y-5">
              <Grid columns={{ mobile: 1, tablet: 2, desktop: 2 }} space={4}>
                <Input
                  label="Check-In Pass Code"
                  value={passCode}
                  onChange={(e) => setPassCode(e.target.value)}
                  onBlur={() => setPassCode(formatPetPassCode(passCode))}
                  hint={`Normalized code: ${formattedPass}`}
                  placeholder="PET-4092"
                />
                <Input
                  label="Microchip ID (15-digit ISO)"
                  value={microchipInput}
                  onChange={(e) => setMicrochipInput(e.target.value)}
                  hint={`Formatted: ${formattedMicrochip || 'N/A'}`}
                  placeholder="985112004567890"
                />
                <Input
                  label="Pet Name"
                  required
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value)
                    if (errors.petName) setErrors((prev) => ({ ...prev, petName: undefined }))
                  }}
                  error={errors.petName}
                  placeholder="Biscoito"
                />
                <Input
                  label="Breed"
                  value={breed}
                  onChange={(e) => setBreed(e.target.value)}
                  placeholder="Golden Retriever"
                />
                <Select
                  label="Species"
                  options={SPECIES_OPTIONS}
                  value={species}
                  onValueChange={(next) => {
                    if (next) setSpecies(next as PetSpecies)
                  }}
                />
                <Select
                  label="Size Category"
                  options={SIZE_OPTIONS}
                  value={size}
                  onValueChange={(next) => {
                    if (next) setSize(next as PetSizeCategory)
                  }}
                />
                <Input
                  label="Weight (kg)"
                  type="number"
                  min="0.05"
                  step="0.1"
                  value={weightInput}
                  onChange={(e) => setWeightInput(e.target.value)}
                  hint={`Clinical dosage display: ${formatPetWeight(safeWeightKg)}`}
                />
                <Select
                  label="Primary Service"
                  options={SERVICE_CATEGORY_OPTIONS}
                  value={category}
                  onValueChange={(next) => {
                    if (next) setCategory(next as PetServiceCategory)
                  }}
                />
                <Input
                  label="Guardian Name"
                  required
                  value={guardianName}
                  onChange={(e) => {
                    setGuardianName(e.target.value)
                    if (errors.guardianName) {
                      setErrors((prev) => ({ ...prev, guardianName: undefined }))
                    }
                  }}
                  error={errors.guardianName}
                  placeholder="Camila Rocha"
                />
                <Input
                  label="Guardian Phone"
                  type="tel"
                  value={guardianPhone}
                  onChange={(e) => setGuardianPhone(e.target.value)}
                  placeholder="(11) 98888-1234"
                />
              </Grid>

              <Stack space={2}>
                <Span id={triageGroupId} className="text-sm font-medium text-am-foreground">
                  Veterinary Triage Priority
                </Span>
                <div
                  role="group"
                  aria-labelledby={triageGroupId}
                  className="grid grid-cols-1 gap-2 sm:grid-cols-2"
                >
                  {TRIAGE_ORDER.map((level) => {
                    const meta = vetTriageMeta[level]
                    const active = triageLevel === level
                    return (
                      <Button
                        key={level}
                        variant={active ? 'primary' : 'tertiary'}
                        aria-pressed={active}
                        className="min-h-9 justify-between px-3 py-2 text-left motion-safe:transition-colors"
                        onClick={() => setTriageLevel(level)}
                      >
                        <Span className="font-semibold">{meta.label}</Span>
                        <Badge tone={meta.tone} appearance={active ? 'solid' : 'soft'}>
                          {formatTriageWaitLabel(meta.maxWaitMinutes)}
                        </Badge>
                      </Button>
                    )
                  })}
                </div>
                <Text variant="caption" color="muted">
                  {triageMeta.description}
                </Text>
              </Stack>

              <Inline space={3} wrap>
                <Button type="submit" variant="primary" className="min-h-9">
                  Register Check-In
                </Button>
                <Button
                  variant="tertiary"
                  className="min-h-9"
                  startIcon={<RotateCcwIcon aria-hidden="true" className="size-4" />}
                  onClick={() => applyPreset(resolvedInitial)}
                >
                  Reset Form
                </Button>
              </Inline>
            </form>
          </Box>

          <Box className="lg:col-span-5">
            <Card as="article" variant="filled" className="h-full">
              <Card.Header>
                <Stack direction="row" justify="between" align="center" wrap space={2}>
                  <Card.Title as="h3">Kennel & Clinic Intake Pass</Card.Title>
                  <Badge tone={categoryMeta.tone}>{categoryMeta.label}</Badge>
                </Stack>
                <Card.Description>{speciesMeta.description}</Card.Description>
              </Card.Header>
              <Card.Content>
                <Stack space={4}>
                  <DescriptionList className="rounded-am-md border border-am-border bg-am-surface p-3.5 text-sm">
                    <div className="flex justify-between gap-3 py-1">
                      <DescriptionTerm>Patient</DescriptionTerm>
                      <DescriptionDetails className="font-semibold text-am-foreground">
                        {name.trim() || 'Unnamed pet'} ({speciesMeta.label})
                      </DescriptionDetails>
                    </div>
                    <div className="flex justify-between gap-3 py-1">
                      <DescriptionTerm>Size & Weight</DescriptionTerm>
                      <DescriptionDetails className="tabular-nums">
                        {sizeMeta.label} · {formatPetWeight(safeWeightKg)}
                      </DescriptionDetails>
                    </div>
                    <div className="flex justify-between gap-3 py-1">
                      <DescriptionTerm>Guardian</DescriptionTerm>
                      <DescriptionDetails>
                        {guardianName.trim() || 'Pending guardian'}
                      </DescriptionDetails>
                    </div>
                    <div className="flex justify-between gap-3 py-1">
                      <DescriptionTerm>Triage SLA</DescriptionTerm>
                      <DescriptionDetails className="tabular-nums">
                        {triageMeta.label} ({formatTriageWaitLabel(triageMeta.maxWaitMinutes)})
                      </DescriptionDetails>
                    </div>
                  </DescriptionList>

                  <Stack space={2}>
                    <Text variant="caption" color="muted" className="font-semibold uppercase">
                      Structured Intake Payload
                    </Text>
                    <pre className="max-h-44 overflow-auto rounded-am-md border border-am-border bg-am-surface p-3 text-xs leading-relaxed text-am-foreground">
                      <code>{passPayloadJson}</code>
                    </pre>
                  </Stack>

                  {submittedPass ? (
                    <Alert tone="success" title={`Check-in registered: ${submittedPass.passCode}`}>
                      {submittedPass.pet.name} queued under{' '}
                      {vetTriageMeta[submittedPass.triageLevel].label} for{' '}
                      {petServiceCategoryMeta[submittedPass.category].label}.
                    </Alert>
                  ) : null}

                  {errors.petName || errors.guardianName ? (
                    <Alert tone="danger" title="Missing required intake information">
                      Please complete the highlighted pet and guardian fields to generate a clinic
                      pass.
                    </Alert>
                  ) : null}
                </Stack>
              </Card.Content>
              <Card.Footer className="justify-between">
                <Text variant="caption" color="muted" className="tabular-nums">
                  Pass {formattedPass}
                </Text>
                <Button
                  variant="secondary"
                  size="sm"
                  className="min-h-9"
                  startIcon={
                    copiedPayload ? (
                      <CheckIcon aria-hidden="true" className="size-4" />
                    ) : (
                      <CopyIcon aria-hidden="true" className="size-4" />
                    )
                  }
                  onClick={() => void handleCopyPayload()}
                >
                  {copiedPayload ? 'Copied' : 'Copy Pass JSON'}
                </Button>
              </Card.Footer>
            </Card>
          </Box>
        </Grid>
      </Stack>
    </section>
  )
}

/**
 * Bath & grooming pipeline tracker paired with vaccination compliance records
 * and one-click guardian notification previews.
 */
export function GroomingBoardAndCareTracker({
  pet,
  clinicName = 'Ametista Vet & Spa',
  initialStage = 'bath',
  stageTimestamps,
  vaccines,
  defaultTab = 'grooming',
  onStageChange,
  onNotifyGuardian,
  className,
}: GroomingBoardAndCareTrackerProps) {
  const headingId = useId()
  const [stage, setStage] = useState<GroomingStageStatus>(initialStage)
  const [vaccineFilter, setVaccineFilter] = useState<'all' | VaccineStatus>('all')
  const [notifiedMessage, setNotifiedMessage] = useState<string | null>(null)

  const currentStageMeta = groomingStageMeta[stage]
  const currentStepIndex = GROOMING_STAGE_ORDER.indexOf(stage)
  const previousStage = currentStepIndex > 0 ? GROOMING_STAGE_ORDER[currentStepIndex - 1] : null
  const nextStage = currentStageMeta.nextStage

  const timelineItems: TimelineItem[] = useMemo(
    () =>
      GROOMING_STAGE_ORDER.map((itemStage, index) => {
        const meta = groomingStageMeta[itemStage]
        const status: TimelineStatus =
          index < currentStepIndex
            ? 'completed'
            : index === currentStepIndex
              ? 'current'
              : 'upcoming'

        return {
          id: itemStage,
          title: meta.label,
          description: GROOMING_STAGE_DESCRIPTIONS[itemStage],
          timestamp: stageTimestamps?.[itemStage],
          status,
        }
      }),
    [currentStepIndex, stageTimestamps],
  )

  const guardianMessage = useMemo(
    () =>
      buildPetGuardianAlertMessage({
        petName: pet.name,
        guardianName: pet.guardianName,
        groomingStage: stage,
        clinicName,
      }),
    [clinicName, pet.guardianName, pet.name, stage],
  )

  const whatsappUrl = useMemo(
    () => buildPetCareWhatsAppUrl(pet.guardianPhone, guardianMessage),
    [guardianMessage, pet.guardianPhone],
  )

  const filteredVaccines = useMemo(
    () =>
      vaccineFilter === 'all'
        ? vaccines
        : vaccines.filter((record) => record.status === vaccineFilter),
    [vaccineFilter, vaccines],
  )

  const overdueCount = useMemo(
    () => vaccines.filter((record) => record.status === 'overdue').length,
    [vaccines],
  )
  const dueSoonCount = useMemo(
    () => vaccines.filter((record) => record.status === 'due-soon').length,
    [vaccines],
  )

  function updateStage(targetStage: GroomingStageStatus) {
    setStage(targetStage)
    setNotifiedMessage(null)
    onStageChange?.(targetStage)
  }

  function handleSendNotification() {
    setNotifiedMessage(guardianMessage)
    onNotifyGuardian?.({
      message: guardianMessage,
      whatsappUrl,
      stage,
    })
  }

  const tabs: TabItem[] = [
    {
      value: 'grooming',
      label: (
        <Span className="inline-flex items-center gap-1.5">
          <DropletIcon aria-hidden="true" className="size-4" />
          <span>Bath & Grooming Board</span>
        </Span>
      ),
      content: (
        <Grid columns={{ mobile: 1, tablet: 1, desktop: 12 }} space={6}>
          <Box className="lg:col-span-7">
            <Stack space={4}>
              <Progress
                label={`Grooming progress (${currentStageMeta.stepOrder} of ${GROOMING_STAGE_ORDER.length})`}
                value={currentStageMeta.stepOrder}
                max={GROOMING_STAGE_ORDER.length}
                showValue
              />
              <Timeline items={timelineItems} ariaLabel={`${pet.name} grooming workflow stages`} />
              <Inline space={3} wrap>
                <Button
                  variant="tertiary"
                  className="min-h-9"
                  disabled={!previousStage}
                  startIcon={<RotateCcwIcon aria-hidden="true" className="size-4" />}
                  onClick={() => previousStage && updateStage(previousStage)}
                >
                  {previousStage
                    ? `Revert to ${groomingStageMeta[previousStage].label}`
                    : 'At Check-In'}
                </Button>
                <Button
                  variant="primary"
                  className="min-h-9"
                  disabled={!nextStage}
                  startIcon={<CheckCircleIcon aria-hidden="true" className="size-4" />}
                  onClick={() => nextStage && updateStage(nextStage)}
                >
                  {nextStage
                    ? `Advance to ${groomingStageMeta[nextStage].label}`
                    : 'Ready for Pickup'}
                </Button>
              </Inline>
            </Stack>
          </Box>

          <Box className="lg:col-span-5">
            <Card as="article" variant="filled" className="h-full">
              <Card.Header>
                <Stack direction="row" justify="between" align="center" wrap space={2}>
                  <Card.Title as="h3">Guardian Live Update</Card.Title>
                  <Badge tone={currentStageMeta.tone}>{currentStageMeta.label}</Badge>
                </Stack>
                <Card.Description>
                  Plain-language notification prepared for {pet.guardianName}.
                </Card.Description>
              </Card.Header>
              <Card.Content>
                <Stack space={4}>
                  <Box className="rounded-am-md border border-am-border bg-am-surface p-3.5 text-sm leading-relaxed">
                    <Text variant="body-small">{guardianMessage}</Text>
                  </Box>
                  <Inline space={3} wrap className="text-xs text-am-muted">
                    <Span className="inline-flex items-center gap-1.5">
                      <UserIcon aria-hidden="true" className="size-3.5" />
                      {pet.guardianName}
                    </Span>
                    <Span className="inline-flex items-center gap-1.5 tabular-nums">
                      <PhoneIcon aria-hidden="true" className="size-3.5" />
                      {pet.guardianPhone}
                    </Span>
                  </Inline>
                  {notifiedMessage ? (
                    <Alert tone="success" title="Guardian notification queued">
                      {notifiedMessage}
                    </Alert>
                  ) : null}
                </Stack>
              </Card.Content>
              <Card.Footer className="justify-between">
                <Button
                  variant="primary"
                  size="sm"
                  className="min-h-9"
                  startIcon={<SendIcon aria-hidden="true" className="size-4" />}
                  onClick={handleSendNotification}
                >
                  Send Guardian Update
                </Button>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-9 items-center justify-center gap-2 rounded-am-md border border-am-border bg-am-surface px-3.5 py-2 text-xs font-semibold text-am-foreground shadow-am-sm motion-safe:transition-colors hover:bg-am-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus"
                >
                  <WhatsAppIcon aria-hidden="true" className="size-4 text-am-success" />
                  Open WhatsApp
                </a>
              </Card.Footer>
            </Card>
          </Box>
        </Grid>
      ),
    },
    {
      value: 'vaccines',
      label: (
        <Span className="inline-flex items-center gap-1.5">
          <PillIcon aria-hidden="true" className="size-4" />
          <span>Vaccination Card ({vaccines.length})</span>
        </Span>
      ),
      content: (
        <Stack space={4}>
          {overdueCount > 0 ? (
            <Alert tone="danger" title="Clinical clearance required before daycare or boarding">
              {overdueCount} vaccine record(s) overdue. Review immunization booster eligibility with
              the duty veterinarian.
            </Alert>
          ) : dueSoonCount > 0 ? (
            <Alert tone="warning" title="Upcoming immunization booster">
              {dueSoonCount} vaccine(s) due within 30 days. Offer booster scheduling at checkout.
            </Alert>
          ) : (
            <Alert tone="success" title="Immunization schedule compliant">
              All recorded vaccines for {pet.name} are up to date for daycare and boarding.
            </Alert>
          )}

          <Inline space={2} wrap>
            {VACCINE_FILTERS.map((filter) => {
              const active = vaccineFilter === filter.value
              return (
                <Button
                  key={filter.value}
                  variant={active ? 'primary' : 'secondary'}
                  size="sm"
                  aria-pressed={active}
                  className="min-h-9 motion-safe:transition-colors"
                  onClick={() => setVaccineFilter(filter.value)}
                >
                  {filter.label}
                </Button>
              )
            })}
          </Inline>

          {filteredVaccines.length === 0 ? (
            <EmptyState
              compact
              icon={<ShieldAlertIcon className="size-5" />}
              title="No matching vaccination records"
              description="Adjust the status filter to inspect other recorded immunizations."
              action={
                <Button
                  variant="secondary"
                  size="sm"
                  className="min-h-9"
                  onClick={() => setVaccineFilter('all')}
                >
                  Show all vaccines
                </Button>
              }
            />
          ) : (
            <Grid columns={{ mobile: 1, tablet: 2, desktop: 3 }} space={4}>
              {filteredVaccines.map((record) => {
                const statusMeta = vaccineStatusMeta[record.status]
                return (
                  <Card key={record.vaccineName} as="article" variant="outlined">
                    <Card.Header>
                      <Stack direction="row" justify="between" align="start" wrap space={2}>
                        <Card.Title as="h3">{record.vaccineName}</Card.Title>
                        <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
                      </Stack>
                      <Card.Description>{statusMeta.description}</Card.Description>
                    </Card.Header>
                    <Card.Content>
                      <Stack space={2} className="text-xs text-am-muted tabular-nums">
                        <Inline space={2} align="center">
                          <CalendarIcon aria-hidden="true" className="size-3.5" />
                          <span>Administered: {record.administeredDate}</span>
                        </Inline>
                        <Inline space={2} align="center">
                          <AlertTriangleIcon aria-hidden="true" className="size-3.5" />
                          <span>Next due: {record.nextDueDate}</span>
                        </Inline>
                      </Stack>
                    </Card.Content>
                  </Card>
                )
              })}
            </Grid>
          )}
        </Stack>
      ),
    },
  ]

  return (
    <section
      aria-labelledby={headingId}
      className={cn(
        'rounded-am-lg border border-am-border bg-am-surface p-5 shadow-am-sm sm:p-6',
        className,
      )}
    >
      <Stack space={5}>
        <header className="flex flex-col gap-3 border-b border-am-border pb-4 sm:flex-row sm:items-center sm:justify-between">
          <Stack space={1}>
            <Inline space={2} align="center" wrap>
              <Badge tone={petSpeciesMeta[pet.species].tone}>
                {petSpeciesMeta[pet.species].label}
              </Badge>
              <Badge tone={petSizeMeta[pet.size].tone}>{petSizeMeta[pet.size].label}</Badge>
              <Badge tone={currentStageMeta.tone}>{currentStageMeta.label}</Badge>
            </Inline>
            <Heading level={2} id={headingId}>
              {pet.name} — Grooming & Health Board
            </Heading>
            <Text variant="body-small" color="muted" className="tabular-nums">
              {pet.breed} · {formatPetWeight(pet.weightKg)} · Microchip{' '}
              {formatMicrochipId(pet.microchipId)}
            </Text>
          </Stack>
        </header>

        <Tabs items={tabs} label="Grooming and health sections" defaultValue={defaultTab} />
      </Stack>
    </section>
  )
}

/**
 * Split-view pet shop, grooming, boarding, and veterinary service catalog
 * paired with a live itemized checkout and auditable visit summary.
 */
export function PetServiceCatalogAndCheckout({
  pet,
  passCode = 'PET-4092',
  groomingStage = 'ready-for-pickup',
  triageLevel = 'routine',
  catalog,
  initialItems = [],
  defaultCurrency = 'USD',
  onCheckout,
  className,
}: PetServiceCatalogAndCheckoutProps) {
  const headingId = useId()
  const [categoryFilter, setCategoryFilter] = useState<'all' | PetServiceCategory>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [currency, setCurrency] = useState<PetCareCurrency>(defaultCurrency)
  const [cartItems, setCartItems] = useState<PetServiceLineItem[]>(() => [...initialItems])
  const [completedSummary, setCompletedSummary] = useState<PetCareVisitSummary | null>(null)
  const [copiedSummary, setCopiedSummary] = useState(false)

  const locale = resolveCurrencyLocale(currency)

  const filteredCatalog = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return catalog.filter((item) => {
      const matchesCategory = categoryFilter === 'all' || item.category === categoryFilter
      const matchesQuery =
        !query ||
        item.name.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query)
      return matchesCategory && matchesQuery
    })
  }, [catalog, categoryFilter, searchQuery])

  const visitSummary = useMemo(
    () =>
      buildPetCareVisitSummary({
        passCode,
        pet,
        groomingStage,
        triageLevel,
        items: cartItems,
        currency,
      }),
    [cartItems, currency, groomingStage, passCode, pet, triageLevel],
  )

  const totalUnits = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems],
  )

  const calculatedTotal = useMemo(() => calculatePetCareTotal(cartItems), [cartItems])

  function addCatalogItem(item: PetServiceCatalogItem) {
    setCompletedSummary(null)
    setCartItems((prev) => {
      const existing = prev.find((entry) => entry.id === item.id)
      if (existing) {
        return prev.map((entry) =>
          entry.id === item.id ? { ...entry, quantity: entry.quantity + 1 } : entry,
        )
      }
      return [
        ...prev,
        {
          id: item.id,
          category: item.category,
          name: item.name,
          quantity: 1,
          unitPrice: item.unitPrice,
        },
      ]
    })
  }

  function updateItemQuantity(id: string, delta: number) {
    setCompletedSummary(null)
    setCartItems((prev) =>
      prev
        .map((entry) => (entry.id === id ? { ...entry, quantity: entry.quantity + delta } : entry))
        .filter((entry) => entry.quantity > 0),
    )
  }

  function removeItem(id: string) {
    setCompletedSummary(null)
    setCartItems((prev) => prev.filter((entry) => entry.id !== id))
  }

  function handleCheckout() {
    if (cartItems.length === 0) return
    setCompletedSummary(visitSummary)
    onCheckout?.(visitSummary, cartItems)
  }

  async function handleCopySummary() {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(visitSummary.summaryText).catch(() => undefined)
    }
    setCopiedSummary(true)
    setTimeout(() => setCopiedSummary(false), 1800)
  }

  return (
    <section
      aria-labelledby={headingId}
      className={cn(
        'rounded-am-lg border border-am-border bg-am-surface p-5 shadow-am-sm sm:p-6',
        className,
      )}
    >
      <Stack space={6}>
        <header className="flex flex-col gap-3 border-b border-am-border pb-4 sm:flex-row sm:items-center sm:justify-between">
          <Stack space={1}>
            <Inline space={2} align="center">
              <Badge tone="primary">
                <ReceiptIcon aria-hidden="true" className="size-3.5" />
                Visit Billing
              </Badge>
              <Badge tone="neutral">{formatPetPassCode(passCode)}</Badge>
            </Inline>
            <Heading level={2} id={headingId}>
              Services, Pet Shop & Visit Checkout
            </Heading>
            <Text variant="body-small" color="muted">
              Combine clinical procedures, bath packages, boarding nights, and nutrition products
              into an itemized summary for {pet.name}.
            </Text>
          </Stack>

          <Inline space={2} align="center">
            <Span className="text-xs font-medium text-am-muted">Currency</Span>
            {(['USD', 'BRL'] as const).map((code) => {
              const active = currency === code
              return (
                <Button
                  key={code}
                  variant={active ? 'primary' : 'tertiary'}
                  size="sm"
                  aria-pressed={active}
                  className="min-h-9 motion-safe:transition-colors"
                  onClick={() => setCurrency(code)}
                >
                  {code}
                </Button>
              )
            })}
          </Inline>
        </header>

        <Grid columns={{ mobile: 1, tablet: 1, desktop: 12 }} space={6}>
          <Box className="lg:col-span-7">
            <Stack space={4}>
              <Input
                label="Search services or products"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                prefix={<SearchIcon className="size-4" />}
                placeholder="Bath, rabies booster, prescription diet..."
              />

              <Inline space={2} wrap>
                <Button
                  variant={categoryFilter === 'all' ? 'primary' : 'secondary'}
                  size="sm"
                  aria-pressed={categoryFilter === 'all'}
                  className="min-h-9 motion-safe:transition-colors"
                  onClick={() => setCategoryFilter('all')}
                >
                  All categories
                </Button>
                {(Object.keys(petServiceCategoryMeta) as PetServiceCategory[]).map((cat) => {
                  const active = categoryFilter === cat
                  return (
                    <Button
                      key={cat}
                      variant={active ? 'primary' : 'secondary'}
                      size="sm"
                      aria-pressed={active}
                      startIcon={CATEGORY_ICONS[cat]}
                      className="min-h-9 motion-safe:transition-colors"
                      onClick={() => setCategoryFilter(cat)}
                    >
                      {petServiceCategoryMeta[cat].label}
                    </Button>
                  )
                })}
              </Inline>

              {filteredCatalog.length === 0 ? (
                <EmptyState
                  compact
                  icon={<BagIcon className="size-5" />}
                  title="No services or products match your filter"
                  description="Clear the search term or switch categories to view all available care options."
                  action={
                    <Button
                      variant="secondary"
                      size="sm"
                      className="min-h-9"
                      onClick={() => {
                        setCategoryFilter('all')
                        setSearchQuery('')
                      }}
                    >
                      Clear filters
                    </Button>
                  }
                />
              ) : (
                <Grid columns={{ mobile: 1, tablet: 2, desktop: 2 }} space={4}>
                  {filteredCatalog.map((item) => {
                    const catMeta = petServiceCategoryMeta[item.category]
                    const existing = cartItems.find((entry) => entry.id === item.id)
                    return (
                      <Card key={item.id} as="article" variant="outlined">
                        <Card.Header>
                          <Stack direction="row" justify="between" align="center" wrap space={2}>
                            <Badge tone={catMeta.tone}>
                              {CATEGORY_ICONS[item.category]}
                              {catMeta.label}
                            </Badge>
                            {item.durationLabel ? (
                              <Span className="text-xs text-am-muted tabular-nums">
                                {item.durationLabel}
                              </Span>
                            ) : null}
                          </Stack>
                          <Card.Title as="h3">{item.name}</Card.Title>
                          <Card.Description>{item.description}</Card.Description>
                        </Card.Header>
                        <Card.Footer className="justify-between">
                          <Span className="text-base font-bold text-am-foreground tabular-nums">
                            {formatPetCareCurrency(item.unitPrice, currency, locale)}
                          </Span>
                          <Button
                            variant={existing ? 'secondary' : 'primary'}
                            size="sm"
                            className="min-h-9 motion-safe:transition-colors"
                            startIcon={<PlusIcon aria-hidden="true" className="size-4" />}
                            onClick={() => addCatalogItem(item)}
                          >
                            {existing ? `Add (${existing.quantity} in visit)` : 'Add to visit'}
                          </Button>
                        </Card.Footer>
                      </Card>
                    )
                  })}
                </Grid>
              )}
            </Stack>
          </Box>

          <Box className="lg:col-span-5">
            <Card as="article" variant="elevated" className="h-full">
              <Card.Header>
                <Card.Title as="h3">Visit Summary & Checkout</Card.Title>
                <Card.Description>
                  Patient: {pet.name} · Guardian: {pet.guardianName}
                </Card.Description>
              </Card.Header>
              <Card.Content>
                <Stack space={4}>
                  <Grid columns={2} space={3}>
                    <DataCard
                      title="Selected Items"
                      value={totalUnits}
                      headingLevel="h4"
                      variant="filled"
                      size="sm"
                      description={`${cartItems.length} distinct line(s)`}
                    />
                    <DataCard
                      title="Estimated Total"
                      value={formatPetCareCurrency(calculatedTotal, currency, locale)}
                      headingLevel="h4"
                      variant="filled"
                      size="sm"
                      description={visitSummary.stageLabel}
                    />
                  </Grid>

                  {cartItems.length === 0 ? (
                    <EmptyState
                      compact
                      icon={<ReceiptIcon className="size-5" />}
                      title="No services selected yet"
                      description="Add clinical, grooming, or pet shop items from the catalog to build the visit receipt."
                    />
                  ) : (
                    <Stack space={3} aria-label="Selected visit line items">
                      {cartItems.map((line) => (
                        <Box
                          key={line.id}
                          className="flex flex-col gap-2 rounded-am-md border border-am-border bg-am-surface-muted/50 p-3 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <Stack space={1}>
                            <Text variant="body-small" className="font-semibold">
                              {line.name}
                            </Text>
                            <Text variant="caption" color="muted" className="tabular-nums">
                              {formatPetCareCurrency(line.unitPrice, currency, locale)} each ·
                              Subtotal{' '}
                              {formatPetCareCurrency(
                                line.unitPrice * line.quantity,
                                currency,
                                locale,
                              )}
                            </Text>
                          </Stack>

                          <Inline space={2} align="center">
                            <Button
                              variant="tertiary"
                              size="sm"
                              aria-label={`Decrease quantity of ${line.name}`}
                              className="min-h-9 min-w-9 px-2"
                              onClick={() => updateItemQuantity(line.id, -1)}
                            >
                              <MinusIcon aria-hidden="true" className="size-3.5" />
                            </Button>
                            <Span
                              aria-label={`Quantity for ${line.name}`}
                              className="min-w-6 text-center text-sm font-semibold tabular-nums"
                            >
                              {line.quantity}
                            </Span>
                            <Button
                              variant="tertiary"
                              size="sm"
                              aria-label={`Increase quantity of ${line.name}`}
                              className="min-h-9 min-w-9 px-2"
                              onClick={() => updateItemQuantity(line.id, 1)}
                            >
                              <PlusIcon aria-hidden="true" className="size-3.5" />
                            </Button>
                            <Button
                              variant="tertiary"
                              size="sm"
                              aria-label={`Remove ${line.name}`}
                              className="min-h-9 min-w-9 px-2 text-am-danger"
                              onClick={() => removeItem(line.id)}
                            >
                              <TrashIcon aria-hidden="true" className="size-3.5" />
                            </Button>
                          </Inline>
                        </Box>
                      ))}
                    </Stack>
                  )}

                  <Divider />

                  <Stack space={2}>
                    <Text variant="caption" color="muted" className="font-semibold uppercase">
                      Auditable Visit Receipt
                    </Text>
                    <pre className="overflow-auto rounded-am-md border border-am-border bg-am-surface-muted p-3 text-xs leading-relaxed text-am-foreground">
                      <code>{visitSummary.summaryText}</code>
                    </pre>
                  </Stack>

                  {completedSummary ? (
                    <Alert
                      tone="success"
                      title={`Visit finalized (${completedSummary.formattedTotal})`}
                    >
                      Receipt ready for {completedSummary.petName} ({completedSummary.itemCount}{' '}
                      line item(s)).
                    </Alert>
                  ) : null}
                </Stack>
              </Card.Content>
              <Card.Footer className="justify-between">
                <Button
                  variant="secondary"
                  size="sm"
                  className="min-h-9"
                  startIcon={
                    copiedSummary ? (
                      <CheckIcon aria-hidden="true" className="size-4" />
                    ) : (
                      <CopyIcon aria-hidden="true" className="size-4" />
                    )
                  }
                  onClick={() => void handleCopySummary()}
                >
                  {copiedSummary ? 'Copied' : 'Copy Summary'}
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  className="min-h-9"
                  disabled={cartItems.length === 0}
                  onClick={handleCheckout}
                >
                  Complete Visit
                </Button>
              </Card.Footer>
            </Card>
          </Box>
        </Grid>
      </Stack>
    </section>
  )
}
