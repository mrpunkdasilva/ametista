export type PetCareSemanticTone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger'

export type PetCareCurrency = 'USD' | 'BRL'

export type PetSpecies = 'dog' | 'cat' | 'bird' | 'small-mammal' | 'reptile'

export type PetSizeCategory = 'mini' | 'small' | 'medium' | 'large' | 'giant'

export type PetServiceCategory = 'veterinary' | 'grooming' | 'boarding' | 'daycare' | 'pet-shop'

export type GroomingStageStatus = 'checked-in' | 'bath' | 'drying' | 'styling' | 'ready-for-pickup'

export type VetTriageLevel = 'routine' | 'priority' | 'urgent' | 'emergency'

export type VaccineStatus = 'up-to-date' | 'due-soon' | 'overdue'

export interface PetProfile {
  microchipId: string
  name: string
  species: PetSpecies
  size: PetSizeCategory
  breed: string
  weightKg: number
  guardianName: string
  guardianPhone: string
}

export interface PetServiceLineItem {
  id: string
  category: PetServiceCategory
  name: string
  quantity: number
  unitPrice: number
}

export interface VaccineRecord {
  vaccineName: string
  administeredDate: string
  nextDueDate: string
  status: VaccineStatus
}

export interface PetCheckInPassPayload {
  passCode: string
  microchipId: string
  petName: string
  species: PetSpecies
  speciesLabel: string
  size: PetSizeCategory
  category: PetServiceCategory
  triageLevel: VetTriageLevel
  guardianName: string
}

export interface PetCareVisitSummary {
  passCode: string
  petName: string
  speciesLabel: string
  sizeLabel: string
  groomingStage: GroomingStageStatus
  stageLabel: string
  triageLevel: VetTriageLevel
  triageLabel: string
  itemCount: number
  totalAmount: number
  formattedTotal: string
  summaryText: string
}

export const petSpeciesMeta: Record<
  PetSpecies,
  { label: string; tone: PetCareSemanticTone; description: string }
> = {
  dog: {
    label: 'Dog',
    tone: 'primary',
    description: 'Canine clinical, grooming, and boarding protocols',
  },
  cat: {
    label: 'Cat',
    tone: 'success',
    description: 'Feline low-stress handling and quiet suite care',
  },
  bird: {
    label: 'Bird',
    tone: 'warning',
    description: 'Avian exotic specialist care and wing/beak trim',
  },
  'small-mammal': {
    label: 'Small Mammal',
    tone: 'neutral',
    description: 'Rabbits, guinea pigs, hamsters, and ferrets',
  },
  reptile: {
    label: 'Reptile',
    tone: 'neutral',
    description: 'Temperature-controlled terrarium and exotic consults',
  },
}

export const petSizeMeta: Record<
  PetSizeCategory,
  { label: string; weightRangeKg: string; tone: PetCareSemanticTone }
> = {
  mini: { label: 'Mini / Toy', weightRangeKg: 'Up to 4 kg', tone: 'neutral' },
  small: { label: 'Small', weightRangeKg: '4.1 to 10 kg', tone: 'primary' },
  medium: { label: 'Medium', weightRangeKg: '10.1 to 25 kg', tone: 'success' },
  large: { label: 'Large', weightRangeKg: '25.1 to 45 kg', tone: 'warning' },
  giant: { label: 'Giant', weightRangeKg: 'Over 45 kg', tone: 'danger' },
}

export const petServiceCategoryMeta: Record<
  PetServiceCategory,
  { label: string; tone: PetCareSemanticTone; description: string }
> = {
  veterinary: {
    label: 'Veterinary',
    tone: 'danger',
    description: 'Consultations, diagnostics, vaccinations, and clinical procedures',
  },
  grooming: {
    label: 'Bath & Grooming',
    tone: 'primary',
    description: 'Therapeutic bath, coat trim, ear cleaning, and nail care',
  },
  boarding: {
    label: 'Overnight Boarding',
    tone: 'success',
    description: 'Supervised overnight stay with meal and medication tracking',
  },
  daycare: {
    label: 'Daycare',
    tone: 'warning',
    description: 'Structured daytime socialization and enrichment',
  },
  'pet-shop': {
    label: 'Pet Shop',
    tone: 'neutral',
    description: 'Nutrition, prescription diets, toys, and accessories',
  },
}

export const groomingStageMeta: Record<
  GroomingStageStatus,
  {
    label: string
    stepOrder: number
    tone: PetCareSemanticTone
    nextStage: GroomingStageStatus | null
  }
> = {
  'checked-in': {
    label: 'Checked In',
    stepOrder: 1,
    tone: 'neutral',
    nextStage: 'bath',
  },
  bath: {
    label: 'In Bath',
    stepOrder: 2,
    tone: 'primary',
    nextStage: 'drying',
  },
  drying: {
    label: 'Drying & Brushing',
    stepOrder: 3,
    tone: 'warning',
    nextStage: 'styling',
  },
  styling: {
    label: 'Trim & Styling',
    stepOrder: 4,
    tone: 'primary',
    nextStage: 'ready-for-pickup',
  },
  'ready-for-pickup': {
    label: 'Ready for Pickup',
    stepOrder: 5,
    tone: 'success',
    nextStage: null,
  },
}

export const vetTriageMeta: Record<
  VetTriageLevel,
  { label: string; tone: PetCareSemanticTone; maxWaitMinutes: number; description: string }
> = {
  routine: {
    label: 'Routine Visit',
    tone: 'neutral',
    maxWaitMinutes: 30,
    description: 'Scheduled wellness checkup, booster shot, or follow-up',
  },
  priority: {
    label: 'Priority',
    tone: 'primary',
    maxWaitMinutes: 15,
    description: 'Mild discomfort or fever requiring prompt evaluation',
  },
  urgent: {
    label: 'Urgent Care',
    tone: 'warning',
    maxWaitMinutes: 5,
    description: 'Acute injury, vomiting, or distress needing rapid stabilization',
  },
  emergency: {
    label: 'Emergency',
    tone: 'danger',
    maxWaitMinutes: 0,
    description: 'Immediate life-saving intervention in resuscitation bay',
  },
}

export const vaccineStatusMeta: Record<
  VaccineStatus,
  { label: string; tone: PetCareSemanticTone; description: string }
> = {
  'up-to-date': {
    label: 'Up to Date',
    tone: 'success',
    description: 'Immunization schedule is active and compliant for boarding',
  },
  'due-soon': {
    label: 'Booster Due Soon',
    tone: 'warning',
    description: 'Annual booster expires within the next 30 days',
  },
  overdue: {
    label: 'Overdue',
    tone: 'danger',
    description: 'Immunization expired; vet clearance required before daycare',
  },
}

/** Formats a numeric pet shop, grooming, or veterinary fee using locale-aware currency. */
export function formatPetCareCurrency(
  amount: number,
  currency: PetCareCurrency = 'USD',
  locale = 'en-US',
): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
  }).format(safeAmount)
}

/** Formats a 15-digit ISO pet microchip ID into grouped 3-digit blocks for readability. */
export function formatMicrochipId(raw: string): string {
  const digits = raw.replace(/\D/g, '')
  if (digits.length !== 15) {
    return raw.trim().toUpperCase()
  }
  return [
    digits.slice(0, 3),
    digits.slice(3, 6),
    digits.slice(6, 9),
    digits.slice(9, 12),
    digits.slice(12, 15),
  ].join('-')
}

/** Formats a pet weight in kilograms (or grams when under 1 kg) for clinical dosage clarity. */
export function formatPetWeight(weightKg: number): string {
  const safeWeight = Math.max(0, Number.isFinite(weightKg) ? weightKg : 0)
  if (safeWeight > 0 && safeWeight < 1) {
    return `${Math.round(safeWeight * 1000)} g`
  }
  return `${Number(safeWeight.toFixed(1))} kg`
}

/** Normalizes a kennel or grooming check-in pass code to uppercase alphanumeric-hyphen format. */
export function formatPetPassCode(raw: string): string {
  return raw
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '')
}

/** Calculates the total price across veterinary, grooming, and pet shop line items. */
export function calculatePetCareTotal(items: readonly PetServiceLineItem[]): number {
  let total = 0
  for (const item of items) {
    const qty = Math.max(0, item.quantity)
    const price = Math.max(0, item.unitPrice)
    total += qty * price
  }
  return Number(total.toFixed(2))
}

/** Builds a structured JSON check-in pass payload for kennel tags and clinic intake. */
export function buildPetCheckInPayload(params: {
  passCode: string
  pet: PetProfile
  category: PetServiceCategory
  triageLevel: VetTriageLevel
}): string {
  const speciesMeta = petSpeciesMeta[params.pet.species]

  const payload: PetCheckInPassPayload = {
    passCode: formatPetPassCode(params.passCode),
    microchipId: formatMicrochipId(params.pet.microchipId),
    petName: params.pet.name.trim(),
    species: params.pet.species,
    speciesLabel: speciesMeta.label,
    size: params.pet.size,
    category: params.category,
    triageLevel: params.triageLevel,
    guardianName: params.pet.guardianName.trim(),
  }

  return JSON.stringify(payload)
}

/** Builds a complete pet care visit summary with formatted totals and human-readable text. */
export function buildPetCareVisitSummary(params: {
  passCode: string
  pet: PetProfile
  groomingStage: GroomingStageStatus
  triageLevel: VetTriageLevel
  items: readonly PetServiceLineItem[]
  currency?: PetCareCurrency
}): PetCareVisitSummary {
  const passCode = formatPetPassCode(params.passCode)
  const speciesMeta = petSpeciesMeta[params.pet.species]
  const sizeMeta = petSizeMeta[params.pet.size]
  const stageMeta = groomingStageMeta[params.groomingStage]
  const triageMeta = vetTriageMeta[params.triageLevel]
  const totalAmount = calculatePetCareTotal(params.items)
  const currency = params.currency ?? 'USD'
  const formattedTotal = formatPetCareCurrency(totalAmount, currency)

  const summaryText = [
    `Pass: ${passCode || 'PENDING'}`,
    `Pet: ${params.pet.name} (${speciesMeta.label}, ${sizeMeta.label}, ${formatPetWeight(params.pet.weightKg)})`,
    `Guardian: ${params.pet.guardianName}`,
    `Grooming Stage: ${stageMeta.label}`,
    `Clinical Triage: ${triageMeta.label}`,
    `Services: ${params.items.length} item(s)`,
    `Total: ${formattedTotal}`,
  ].join('\n')

  return {
    passCode,
    petName: params.pet.name,
    speciesLabel: speciesMeta.label,
    sizeLabel: sizeMeta.label,
    groomingStage: params.groomingStage,
    stageLabel: stageMeta.label,
    triageLevel: params.triageLevel,
    triageLabel: triageMeta.label,
    itemCount: params.items.length,
    totalAmount,
    formattedTotal,
    summaryText,
  }
}

/** Builds a clear, non-technical status notification message for the pet's guardian. */
export function buildPetGuardianAlertMessage(params: {
  petName: string
  guardianName: string
  groomingStage: GroomingStageStatus
  clinicName: string
}): string {
  const stageLabel = groomingStageMeta[params.groomingStage].label
  if (params.groomingStage === 'ready-for-pickup') {
    return `Hello ${params.guardianName}, ${params.petName} is ${stageLabel.toLowerCase()} at ${params.clinicName}!`
  }
  return `Hello ${params.guardianName}, ${params.petName} is currently at the "${stageLabel}" stage at ${params.clinicName}.`
}

/** Builds a sanitized WhatsApp deep link for guardian status updates or appointment confirmations. */
export function buildPetCareWhatsAppUrl(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, '')
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`
}

export const PetCareDomain = {
  petSpeciesMeta,
  petSizeMeta,
  petServiceCategoryMeta,
  groomingStageMeta,
  vetTriageMeta,
  vaccineStatusMeta,
  formatPetCareCurrency,
  formatMicrochipId,
  formatPetWeight,
  formatPetPassCode,
  calculatePetCareTotal,
  buildPetCheckInPayload,
  buildPetCareVisitSummary,
  buildPetGuardianAlertMessage,
  buildPetCareWhatsAppUrl,
} as const
