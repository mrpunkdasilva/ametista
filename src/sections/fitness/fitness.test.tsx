import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  calculateBodyFatMass,
  calculateLeanMass,
  FitnessDomain,
  formatFitnessCurrency,
  formatRestDuration,
} from '../../domains/fitness'
import { expectNoA11yViolations } from '../../tests/a11y'
import {
  BodyAssessment,
  ClassScheduleBoard,
  MembershipPortal,
  RestTimer,
  SpotBooking,
  WorkoutPlanSheet,
  type BodyAssessmentEntry,
  type FitnessClassSession,
  type MembershipPlanOption,
  type WorkoutSplit,
} from './index'

const sessions: FitnessClassSession[] = [
  {
    id: 'cls-1',
    title: 'Hypertrophy & Barbell',
    modality: 'strength',
    instructor: 'Coach Marcus Vance',
    branch: 'Downtown Flagship',
    day: 'Mon',
    startTime: '07:00',
    durationMinutes: 55,
    capacity: 18,
    spotsRemaining: 5,
    level: 'All Levels',
  },
  {
    id: 'cls-2',
    title: 'Reformer Pilates Flow',
    modality: 'pilates',
    instructor: 'Elena Rostova',
    branch: 'Midtown Studio',
    day: 'Tue',
    startTime: '09:30',
    durationMinutes: 50,
    capacity: 10,
    spotsRemaining: 2,
    level: 'Beginner',
  },
  {
    id: 'cls-3',
    title: 'CrossFit WOD: Metcon',
    modality: 'crossfit',
    instructor: 'Coach Devon Brooks',
    branch: 'Downtown Flagship',
    day: 'Wed',
    startTime: '18:00',
    durationMinutes: 60,
    capacity: 16,
    spotsRemaining: 0,
    waitlistCount: 3,
    level: 'Intermediate',
  },
]

const splits: WorkoutSplit[] = [
  {
    id: 'A',
    title: 'Upper Body Push',
    focus: 'Chest and shoulders',
    estimatedMinutes: 50,
    coachName: 'Marcus Vance',
    exercises: [
      {
        id: 'ex-1',
        name: 'Barbell Bench Press',
        muscleGroup: 'Chest',
        sets: 3,
        reps: '8-10',
        loggedWeightKg: 75,
        restSeconds: 90,
        executionGuide: 'Keep shoulder blades retracted and lower bar with control.',
      },
    ],
  },
  {
    id: 'B',
    title: 'Lower Body Power',
    focus: 'Quads and hamstrings',
    estimatedMinutes: 55,
    coachName: 'Marcus Vance',
    exercises: [
      {
        id: 'ex-2',
        name: 'Back Squat',
        muscleGroup: 'Quadriceps',
        sets: 3,
        reps: '6-8',
        loggedWeightKg: 100,
        restSeconds: 120,
        executionGuide: 'Brace core and track knees over toes.',
      },
    ],
  },
  {
    id: 'C',
    title: 'Upper Body Pull',
    focus: 'Back and biceps',
    estimatedMinutes: 45,
    coachName: 'Devon Brooks',
    exercises: [
      {
        id: 'ex-3',
        name: 'Weighted Pull-Up',
        muscleGroup: 'Back',
        sets: 3,
        reps: '8-10',
        loggedWeightKg: 10,
        restSeconds: 90,
        executionGuide: 'Depress scapulae before pulling chest to bar.',
      },
    ],
  },
]

const assessments: BodyAssessmentEntry[] = [
  {
    id: 'a-1',
    date: 'Jan 2026',
    weightKg: 82.4,
    bodyFatPercent: 21.5,
    leanMassKg: 64.7,
    waistCm: 88.0,
    bmi: 25.7,
  },
  {
    id: 'a-2',
    date: 'May 2026',
    weightKg: 78.6,
    bodyFatPercent: 16.8,
    leanMassKg: 65.4,
    waistCm: 82.5,
    bmi: 24.5,
    evaluatorName: 'Dr. Carla Mendes',
    notes: 'Consistent lean mass retention.',
  },
]

const plans: MembershipPlanOption[] = [
  {
    id: 'annual',
    name: 'Annual Black',
    billingCycle: 'Billed annually',
    monthlyPrice: 89,
    perks: ['All branches', 'Unlimited classes'],
  },
  {
    id: 'recurring',
    name: 'Monthly Flex',
    billingCycle: 'Recurring monthly',
    monthlyPrice: 109,
    perks: ['Home branch'],
  },
  {
    id: 'wellhub',
    name: 'Wellhub (Gympass)',
    billingCycle: 'Corporate benefit',
    monthlyPrice: 0,
    isPartner: true,
    perks: ['Daily check-in'],
  },
  {
    id: 'totalpass',
    name: 'TotalPass',
    billingCycle: 'Corporate benefit',
    monthlyPrice: 0,
    isPartner: true,
    perks: ['Partner studio access'],
  },
]

describe('Fitness Section & Domain', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('filters ClassScheduleBoard by modality and handles 1-click booking and waitlist', async () => {
    const user = userEvent.setup()
    const onBookingChange = vi.fn()
    const onWaitlistChange = vi.fn()

    const { container } = render(
      <ClassScheduleBoard
        sessions={sessions}
        onBookingChange={onBookingChange}
        onWaitlistChange={onWaitlistChange}
      />,
    )

    expect(screen.getByText('Hypertrophy & Barbell')).toBeInTheDocument()
    expect(screen.getByText('Reformer Pilates Flow')).toBeInTheDocument()
    expect(screen.getByText('CrossFit WOD: Metcon')).toBeInTheDocument()

    // Filter by Pilates modality
    await user.click(screen.getByRole('button', { name: 'Pilates' }))
    expect(screen.getByText('Reformer Pilates Flow')).toBeInTheDocument()
    expect(screen.queryByText('Hypertrophy & Barbell')).not.toBeInTheDocument()

    // Book spot in 1 click
    await user.click(screen.getByRole('button', { name: 'Book spot (1-click)' }))
    expect(onBookingChange).toHaveBeenCalledWith('cls-2', true)
    expect(screen.getByRole('button', { name: /Booked — Cancel spot/i })).toBeInTheDocument()

    // Switch to CrossFit / WOD (full class -> waitlist)
    await user.click(screen.getByRole('button', { name: 'CrossFit / WOD' }))
    await user.click(screen.getByRole('button', { name: /Join waitlist/i }))
    expect(onWaitlistChange).toHaveBeenCalledWith('cls-3', true)
    expect(screen.getByRole('button', { name: /On waitlist \(#4\)/i })).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('renders SpotBooking standalone and toggles reservation', async () => {
    const user = userEvent.setup()
    const onBook = vi.fn()
    const { container } = render(
      <SpotBooking
        sessionId="s-1"
        classTitle="Spinning"
        capacity={20}
        spotsRemaining={4}
        onBook={onBook}
      />,
    )

    expect(screen.getByText('4 spots left')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Book spot (1-click)' }))
    expect(onBook).toHaveBeenCalledWith('s-1')
    await expectNoA11yViolations(container)
  })

  it('switches Workout A/B/C splits, toggles execution guide, and checks off sets in WorkoutPlanSheet', async () => {
    const user = userEvent.setup()
    const onSetToggle = vi.fn()

    const { container } = render(
      <WorkoutPlanSheet splits={splits} onSetToggle={onSetToggle} />,
    )

    expect(screen.getByText('Upper Body Push')).toBeInTheDocument()
    expect(screen.getByText('Barbell Bench Press')).toBeInTheDocument()

    // Toggle execution guide
    await user.click(screen.getByRole('button', { name: 'Execution guide' }))
    expect(
      screen.getByText('Keep shoulder blades retracted and lower bar with control.'),
    ).toBeInTheDocument()

    // Check off first set
    await user.click(screen.getByRole('checkbox', { name: 'Set 1' }))
    expect(onSetToggle).toHaveBeenCalledWith('ex-1', 0, true)
    expect(screen.getByText('1/3 sets completed')).toBeInTheDocument()

    // Switch to Workout B tab
    await user.click(screen.getByRole('tab', { name: 'Workout B' }))
    expect(screen.getByText('Lower Body Power')).toBeInTheDocument()
    expect(screen.getByText('Back Squat')).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('counts down and resets in RestTimer', () => {
    vi.useFakeTimers()
    const onComplete = vi.fn()

    render(<RestTimer initialSeconds={3} presets={[3, 60]} onComplete={onComplete} />)

    expect(screen.getByText('00:03')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Start' }))

    act(() => {
      vi.advanceTimersByTime(3000)
    })

    expect(screen.getByText('00:00')).toBeInTheDocument()
    expect(screen.getByText('Rest complete')).toBeInTheDocument()
    expect(onComplete).toHaveBeenCalledTimes(1)

    fireEvent.click(screen.getByRole('button', { name: 'Reset' }))
    expect(screen.getByText('00:03')).toBeInTheDocument()
  })

  it('renders BodyAssessment chart and KeyValueList comparison and switches metrics', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <BodyAssessment memberName="Jordan Taylor" assessments={assessments} />,
    )

    expect(screen.getByText('Body Composition Trend')).toBeInTheDocument()
    expect(screen.getByText('78.6 kg (-3.8 kg)')).toBeInTheDocument()
    expect(screen.getByText('16.8 % (-4.7 %)')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Body fat (%)' }))
    expect(screen.getByText('Body fat (%) Evolution')).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('manages plans, Wellhub/TotalPass linking, and membership freeze in MembershipPortal', async () => {
    const user = userEvent.setup()
    const onSelectPlan = vi.fn()
    const onLinkPartnerPass = vi.fn()
    const onTogglePause = vi.fn()

    const { container } = render(
      <MembershipPortal
        memberName="Jordan Taylor"
        memberCode="FIT-2026-8842"
        currentTier="annual"
        plans={plans}
        onSelectPlan={onSelectPlan}
        onLinkPartnerPass={onLinkPartnerPass}
        onTogglePause={onTogglePause}
      />,
    )

    await user.click(screen.getAllByRole('button', { name: 'Select plan' })[0])
    expect(onSelectPlan).toHaveBeenCalledWith('recurring')

    await user.click(screen.getByRole('button', { name: 'TotalPass' }))
    await user.type(screen.getByLabelText('TotalPass check-in token'), 'TP-9981')
    await user.click(screen.getByRole('button', { name: 'Verify & link pass' }))
    expect(onLinkPartnerPass).toHaveBeenCalledWith('totalpass', 'TP-9981')

    await user.click(screen.getByRole('button', { name: 'Freeze membership' }))
    expect(onTogglePause).toHaveBeenCalledWith(true)
    expect(screen.getByRole('button', { name: 'Reactivate plan' })).toBeInTheDocument()
    expect(screen.getAllByText('Paused').length).toBeGreaterThanOrEqual(1)

    await expectNoA11yViolations(container)
  })

  it('exposes FitnessDomain metadata and calculation helpers', () => {
    expect(FitnessDomain.fitnessModalityMeta.crossfit.label).toBe('CrossFit / WOD')
    expect(FitnessDomain.membershipTierMeta.wellhub.label).toBe('Wellhub (Gympass)')
    expect(formatFitnessCurrency(89)).toBe('$89.00')
    expect(calculateBodyFatMass(80, 20)).toBe(16)
    expect(calculateLeanMass(80, 20)).toBe(64)
    expect(formatRestDuration(90)).toBe('01:30')
  })
})
