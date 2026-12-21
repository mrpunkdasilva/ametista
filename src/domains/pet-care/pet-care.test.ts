import { describe, expect, it } from 'vitest'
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
  PetCareDomain,
  petServiceCategoryMeta,
  petSizeMeta,
  petSpeciesMeta,
  vaccineStatusMeta,
  vetTriageMeta,
  type PetProfile,
  type PetServiceLineItem,
} from './index'

const samplePet: PetProfile = {
  microchipId: '985112004567890',
  name: 'Biscoito',
  species: 'dog',
  size: 'medium',
  breed: 'Mixed Breed',
  weightKg: 14.2,
  guardianName: 'Camila Rocha',
  guardianPhone: '(11) 98888-1234',
}

const sampleItems: readonly PetServiceLineItem[] = [
  {
    id: 'svc-1',
    category: 'grooming',
    name: 'Full Bath & Coat Trim',
    quantity: 1,
    unitPrice: 65,
  },
  {
    id: 'svc-2',
    category: 'veterinary',
    name: 'Annual Rabies Booster',
    quantity: 1,
    unitPrice: 40,
  },
  {
    id: 'svc-3',
    category: 'pet-shop',
    name: 'Dental Chew Pack',
    quantity: 2,
    unitPrice: 12.5,
  },
]

describe('PetCareDomain', () => {
  it('exposes metadata records with semantic tones and descriptive labels', () => {
    expect(petSpeciesMeta.cat.tone).toBe('success')
    expect(petSizeMeta.large.weightRangeKg).toBe('25.1 to 45 kg')
    expect(petServiceCategoryMeta.veterinary.tone).toBe('danger')
    expect(groomingStageMeta.bath.nextStage).toBe('drying')
    expect(groomingStageMeta['ready-for-pickup'].nextStage).toBeNull()
    expect(vetTriageMeta.emergency.maxWaitMinutes).toBe(0)
    expect(vaccineStatusMeta.overdue.tone).toBe('danger')
    expect(PetCareDomain.vetTriageMeta.urgent.tone).toBe('warning')
  })

  it('formats currency, 15-digit ISO microchip IDs, weights, and check-in pass codes', () => {
    expect(formatPetCareCurrency(130)).toBe('$130.00')
    expect(formatPetCareCurrency(130, 'BRL', 'pt-BR')).toContain('130,00')
    expect(formatMicrochipId('985112004567890')).toBe('985-112-004-567-890')
    expect(formatMicrochipId('abc-123')).toBe('ABC-123')
    expect(formatPetWeight(0.65)).toBe('650 g')
    expect(formatPetWeight(14.24)).toBe('14.2 kg')
    expect(formatPetPassCode(' pet-4092! ')).toBe('PET-4092')
  })

  it('calculates total service amounts and builds check-in JSON payloads', () => {
    expect(calculatePetCareTotal(sampleItems)).toBe(130)

    const payloadJson = buildPetCheckInPayload({
      passCode: 'pet-4092',
      pet: samplePet,
      category: 'grooming',
      triageLevel: 'routine',
    })

    expect(JSON.parse(payloadJson)).toEqual({
      passCode: 'PET-4092',
      microchipId: '985-112-004-567-890',
      petName: 'Biscoito',
      species: 'dog',
      speciesLabel: 'Dog',
      size: 'medium',
      category: 'grooming',
      triageLevel: 'routine',
      guardianName: 'Camila Rocha',
    })
  })

  it('builds pet care visit summaries, guardian alerts, and WhatsApp links', () => {
    const summary = buildPetCareVisitSummary({
      passCode: 'pet-4092',
      pet: samplePet,
      groomingStage: 'ready-for-pickup',
      triageLevel: 'routine',
      items: sampleItems,
    })

    expect(summary.passCode).toBe('PET-4092')
    expect(summary.speciesLabel).toBe('Dog')
    expect(summary.stageLabel).toBe('Ready for Pickup')
    expect(summary.triageLabel).toBe('Routine Visit')
    expect(summary.itemCount).toBe(3)
    expect(summary.totalAmount).toBe(130)
    expect(summary.formattedTotal).toBe('$130.00')
    expect(summary.summaryText).toContain('Pet: Biscoito (Dog, Medium, 14.2 kg)')
    expect(summary.summaryText).toContain('Total: $130.00')

    const alertMsg = buildPetGuardianAlertMessage({
      petName: 'Biscoito',
      guardianName: 'Camila Rocha',
      groomingStage: 'ready-for-pickup',
      clinicName: 'Ametista Vet & Spa',
    })
    expect(alertMsg).toBe('Hello Camila Rocha, Biscoito is ready for pickup at Ametista Vet & Spa!')

    const whatsappUrl = buildPetCareWhatsAppUrl(samplePet.guardianPhone, alertMsg)
    expect(whatsappUrl).toMatch(/^https:\/\/wa\.me\/11988881234\?text=/)
  })
})
