import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import type {
  GroomingStageStatus,
  PetProfile,
  PetServiceLineItem,
  VaccineRecord,
  VetTriageLevel,
} from '../../domains/pet-care'
import { Stack } from '../../primitives'
import {
  GroomingBoardAndCareTracker,
  PetCheckInAndTriageSection,
  PetServiceCatalogAndCheckout,
  type PetServiceCatalogItem,
} from './index'

const meta: Meta = {
  title: 'Solutions/Pet Care/Pet Care Suite',
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Complete Pet Shop, Veterinary Clinic, and Grooming suite: `PetCheckInAndTriageSection`, `GroomingBoardAndCareTracker`, and `PetServiceCatalogAndCheckout`.',
      },
    },
  },
}

export default meta

type Story = StoryObj

const samplePresetPets: readonly PetProfile[] = [
  {
    microchipId: '985112004567890',
    name: 'Biscoito',
    species: 'dog',
    size: 'medium',
    breed: 'Mixed Breed',
    weightKg: 14.2,
    guardianName: 'Camila Rocha',
    guardianPhone: '(11) 98888-1234',
  },
  {
    microchipId: '985112009911223',
    name: 'Mingau',
    species: 'cat',
    size: 'small',
    breed: 'Ragdoll',
    weightKg: 4.8,
    guardianName: 'Rafael Tavares',
    guardianPhone: '(11) 97744-5500',
  },
  {
    microchipId: '985112001234567',
    name: 'Pipoca',
    species: 'bird',
    size: 'mini',
    breed: 'Cockatiel',
    weightKg: 0.095,
    guardianName: 'Juliana Mendes',
    guardianPhone: '(11) 99123-8877',
  },
]

const sampleVaccines: readonly VaccineRecord[] = [
  {
    vaccineName: 'Rabies (Annual)',
    administeredDate: '2026-02-14',
    nextDueDate: '2027-02-14',
    status: 'up-to-date',
  },
  {
    vaccineName: 'V10 Polyvalent',
    administeredDate: '2025-12-28',
    nextDueDate: '2026-12-28',
    status: 'due-soon',
  },
  {
    vaccineName: 'Bordetella (Kennel Cough)',
    administeredDate: '2025-09-10',
    nextDueDate: '2026-09-10',
    status: 'overdue',
  },
]

const sampleCatalog: readonly PetServiceCatalogItem[] = [
  {
    id: 'svc-bath',
    category: 'grooming',
    name: 'Full Bath & Coat Trim',
    description: 'Hydro-bath, warm blow-dry, breed trim, nail clip, and ear cleaning.',
    unitPrice: 65,
    durationLabel: '90 min',
  },
  {
    id: 'svc-vet-consult',
    category: 'veterinary',
    name: 'Clinical Wellness Consultation',
    description: 'Full physical exam, vital signs check, and preventive care plan.',
    unitPrice: 85,
    durationLabel: '30 min',
  },
  {
    id: 'svc-rabies',
    category: 'veterinary',
    name: 'Annual Rabies Booster',
    description: 'Certified immunization dose with digital vaccination card update.',
    unitPrice: 40,
    durationLabel: '15 min',
  },
  {
    id: 'svc-daycare',
    category: 'daycare',
    name: 'Structured Daycare Session',
    description: 'Supervised playgroups, enrichment puzzles, and rest periods.',
    unitPrice: 48,
    durationLabel: '8 hours',
  },
  {
    id: 'svc-boarding',
    category: 'boarding',
    name: 'Overnight Comfort Suite',
    description: 'Private climate-controlled suite with evening feeding & webcam check-in.',
    unitPrice: 95,
    durationLabel: '1 night',
  },
  {
    id: 'svc-chew',
    category: 'pet-shop',
    name: 'Dental Chew Pack',
    description: 'Veterinary-approved enzymatic dental treats (pack of 14).',
    unitPrice: 12.5,
  },
]

const sampleInitialItems: readonly PetServiceLineItem[] = [
  {
    id: 'svc-bath',
    category: 'grooming',
    name: 'Full Bath & Coat Trim',
    quantity: 1,
    unitPrice: 65,
  },
  {
    id: 'svc-chew',
    category: 'pet-shop',
    name: 'Dental Chew Pack',
    quantity: 2,
    unitPrice: 12.5,
  },
]

function ConnectedPetCareDemo() {
  const [activePet, setActivePet] = useState<PetProfile>(samplePresetPets[0])
  const [passCode, setPassCode] = useState('PET-4092')
  const [triageLevel, setTriageLevel] = useState<VetTriageLevel>('routine')
  const [groomingStage, setGroomingStage] = useState<GroomingStageStatus>('bath')

  return (
    <Stack space={6}>
      <PetCheckInAndTriageSection
        clinicName="Ametista Vet & Spa"
        presetPets={samplePresetPets}
        initialPet={activePet}
        defaultPassCode={passCode}
        defaultTriageLevel={triageLevel}
        onSubmitCheckIn={(submission) => {
          setActivePet(submission.pet)
          setPassCode(submission.passCode)
          setTriageLevel(submission.triageLevel)
        }}
      />

      <GroomingBoardAndCareTracker
        pet={activePet}
        clinicName="Ametista Vet & Spa"
        initialStage={groomingStage}
        stageTimestamps={{
          'checked-in': '09:15',
          bath: '09:30',
        }}
        vaccines={sampleVaccines}
        onStageChange={setGroomingStage}
      />

      <PetServiceCatalogAndCheckout
        pet={activePet}
        passCode={passCode}
        groomingStage={groomingStage}
        triageLevel={triageLevel}
        catalog={sampleCatalog}
        initialItems={sampleInitialItems}
      />
    </Stack>
  )
}

export const FullPetCareSuite: Story = {
  name: 'Connected Pet Care Workflow',
  render: () => <ConnectedPetCareDemo />,
}

export const CheckInAndTriage: Story = {
  name: 'PetCheckInAndTriageSection',
  render: () => (
    <PetCheckInAndTriageSection
      clinicName="Ametista Vet & Spa"
      presetPets={samplePresetPets}
      initialPet={samplePresetPets[0]}
    />
  ),
}

export const GroomingAndVaccines: Story = {
  name: 'GroomingBoardAndCareTracker',
  render: () => (
    <GroomingBoardAndCareTracker
      pet={samplePresetPets[0]}
      clinicName="Ametista Vet & Spa"
      initialStage="drying"
      stageTimestamps={{
        'checked-in': '09:10',
        bath: '09:25',
        drying: '10:05',
      }}
      vaccines={sampleVaccines}
    />
  ),
}

export const ServiceCatalogAndCheckout: Story = {
  name: 'PetServiceCatalogAndCheckout',
  render: () => (
    <PetServiceCatalogAndCheckout
      pet={samplePresetPets[0]}
      passCode="PET-4092"
      groomingStage="ready-for-pickup"
      triageLevel="routine"
      catalog={sampleCatalog}
      initialItems={sampleInitialItems}
    />
  ),
}
