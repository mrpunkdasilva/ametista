import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { PetProfile, VaccineRecord } from '../../domains/pet-care'
import { expectNoA11yViolations } from '../../tests/a11y'
import {
  GroomingBoardAndCareTracker,
  PetCheckInAndTriageSection,
  PetServiceCatalogAndCheckout,
  type PetServiceCatalogItem,
} from './index'

const samplePresets: readonly PetProfile[] = [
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
    description: 'Hydro-bath, warm blow-dry, and breed trim.',
    unitPrice: 65,
    durationLabel: '90 min',
  },
  {
    id: 'svc-rabies',
    category: 'veterinary',
    name: 'Annual Rabies Booster',
    description: 'Certified immunization dose.',
    unitPrice: 40,
    durationLabel: '15 min',
  },
  {
    id: 'svc-chew',
    category: 'pet-shop',
    name: 'Dental Chew Pack',
    description: 'Enzymatic dental treats.',
    unitPrice: 12.5,
  },
]

describe('Pet Care UI Sections', () => {
  it('handles preset selection, validation, triage selection, pass submission, and a11y in PetCheckInAndTriageSection', async () => {
    const user = userEvent.setup()
    const onSubmitCheckIn = vi.fn()

    const { container } = render(
      <PetCheckInAndTriageSection
        clinicName="Ametista Vet & Spa"
        presetPets={samplePresets}
        initialPet={samplePresets[0]}
        defaultPassCode=" pet-4092! "
        onSubmitCheckIn={onSubmitCheckIn}
      />,
    )

    expect(screen.getByText('985-112-004-567-890')).toBeInTheDocument()
    expect(screen.getByText('14.2 kg')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Pipoca/i }))
    expect(screen.getByText('985-112-001-234-567')).toBeInTheDocument()
    expect(screen.getByText('95 g')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Urgent Care/i }))
    expect(screen.getByRole('button', { name: /Urgent Care/i })).toHaveAttribute(
      'aria-pressed',
      'true',
    )

    const petNameInput = screen.getByLabelText(/Pet Name/i)
    await user.clear(petNameInput)
    await user.click(screen.getByRole('button', { name: 'Register Check-In' }))
    expect(screen.getByText('Enter the pet name before registering check-in.')).toBeInTheDocument()
    expect(onSubmitCheckIn).not.toHaveBeenCalled()

    await user.type(petNameInput, 'Pipoca')
    await user.click(screen.getByRole('button', { name: 'Register Check-In' }))

    expect(onSubmitCheckIn).toHaveBeenCalledWith(
      expect.objectContaining({
        passCode: 'PET-4092',
        triageLevel: 'urgent',
        pet: expect.objectContaining({
          name: 'Pipoca',
          species: 'bird',
          weightKg: 0.095,
        }),
      }),
    )
    expect(screen.getByText('Check-in registered: PET-4092')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Copy Pass JSON' }))
    expect(screen.getByRole('button', { name: 'Copied' })).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('advances/reverts grooming stages, sends guardian alert, filters vaccines, and passes a11y in GroomingBoardAndCareTracker', async () => {
    const user = userEvent.setup()
    const onStageChange = vi.fn()
    const onNotifyGuardian = vi.fn()

    const { container } = render(
      <GroomingBoardAndCareTracker
        pet={samplePresets[0]}
        clinicName="Ametista Vet & Spa"
        initialStage="styling"
        vaccines={sampleVaccines}
        onStageChange={onStageChange}
        onNotifyGuardian={onNotifyGuardian}
      />,
    )

    expect(
      screen.getByText(/Biscoito is currently at the "Trim & Styling" stage/i),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Advance to Ready for Pickup' }))
    expect(onStageChange).toHaveBeenCalledWith('ready-for-pickup')
    expect(
      screen.getByText('Hello Camila Rocha, Biscoito is ready for pickup at Ametista Vet & Spa!'),
    ).toBeInTheDocument()

    const whatsappLink = screen.getByRole('link', { name: /Open WhatsApp/i })
    expect(whatsappLink).toHaveAttribute(
      'href',
      expect.stringMatching(/^https:\/\/wa\.me\/11988881234\?text=/),
    )

    await user.click(screen.getByRole('button', { name: 'Send Guardian Update' }))
    expect(onNotifyGuardian).toHaveBeenCalledWith(
      expect.objectContaining({
        stage: 'ready-for-pickup',
        message: 'Hello Camila Rocha, Biscoito is ready for pickup at Ametista Vet & Spa!',
      }),
    )
    expect(screen.getByText('Guardian notification queued')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Revert to Trim & Styling' }))
    expect(onStageChange).toHaveBeenCalledWith('styling')

    await expectNoA11yViolations(container)

    await user.click(screen.getByRole('tab', { name: /Vaccination Card/i }))
    expect(screen.getByText('Rabies (Annual)')).toBeInTheDocument()
    expect(screen.getByText('Bordetella (Kennel Cough)')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Overdue' }))
    expect(screen.queryByText('Rabies (Annual)')).not.toBeInTheDocument()
    expect(screen.getByText('Bordetella (Kennel Cough)')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Booster Due Soon' }))
    expect(screen.getByText('No matching vaccination records')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Show all vaccines' }))
    expect(screen.getByText('Rabies (Annual)')).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('filters service catalog, updates cart quantities, switches currency, checks out, and passes a11y in PetServiceCatalogAndCheckout', async () => {
    const user = userEvent.setup()
    const onCheckout = vi.fn()

    const { container } = render(
      <PetServiceCatalogAndCheckout
        pet={samplePresets[0]}
        passCode="PET-4092"
        groomingStage="ready-for-pickup"
        triageLevel="routine"
        catalog={sampleCatalog}
        onCheckout={onCheckout}
      />,
    )

    expect(screen.getByText('No services selected yet')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Complete Visit' })).toBeDisabled()

    await user.click(screen.getByRole('button', { name: 'Veterinary' }))
    expect(screen.getByText('Annual Rabies Booster')).toBeInTheDocument()
    expect(screen.queryByText('Full Bath & Coat Trim')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'All categories' }))
    await user.type(screen.getByLabelText('Search services or products'), 'Dental')
    expect(screen.getByText('Dental Chew Pack')).toBeInTheDocument()
    expect(screen.queryByText('Annual Rabies Booster')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Add to visit' }))
    await user.click(screen.getByRole('button', { name: 'Increase quantity of Dental Chew Pack' }))
    expect(screen.getByText('$25.00')).toBeInTheDocument()

    await user.clear(screen.getByLabelText('Search services or products'))
    await user.click(screen.getAllByRole('button', { name: 'Add to visit' })[0])
    expect(screen.getByText('$90.00')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'BRL' }))
    expect(screen.getByRole('button', { name: 'BRL' })).toHaveAttribute('aria-pressed', 'true')

    await user.click(screen.getByRole('button', { name: 'USD' }))
    await user.click(screen.getByRole('button', { name: 'Complete Visit' }))

    expect(onCheckout).toHaveBeenCalledWith(
      expect.objectContaining({
        passCode: 'PET-4092',
        petName: 'Biscoito',
        totalAmount: 90,
        formattedTotal: '$90.00',
      }),
      expect.arrayContaining([
        expect.objectContaining({ id: 'svc-chew', quantity: 2 }),
        expect.objectContaining({ id: 'svc-bath', quantity: 1 }),
      ]),
    )
    expect(screen.getByText('Visit finalized ($90.00)')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Decrease quantity of Dental Chew Pack' }))
    expect(screen.getByText('$77.50')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Remove Dental Chew Pack' }))
    expect(screen.queryByLabelText('Quantity for Dental Chew Pack')).not.toBeInTheDocument()

    await expectNoA11yViolations(container)
  })
})
