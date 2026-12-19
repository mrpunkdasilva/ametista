import type { Meta, StoryObj } from '@storybook/react-vite'
import { Stack } from '../../primitives'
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

const meta: Meta = {
  title: 'Solutions/Fitness/Fitness Suite',
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Complete fitness, gym, Pilates, and personal training suite: `ClassScheduleBoard`, `SpotBooking`, `WorkoutPlanSheet`, `RestTimer`, `BodyAssessment`, and `MembershipPortal`.',
      },
    },
  },
}

export default meta

type Story = StoryObj

const sampleSessions: FitnessClassSession[] = [
  {
    id: 'cls-1',
    title: 'Hypertrophy & Barbell Foundations',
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
    title: 'Reformer Pilates Core Flow',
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
    title: 'CrossFit WOD: Metcon Engine',
    modality: 'crossfit',
    instructor: 'Coach Devon Brooks',
    branch: 'Downtown Flagship',
    day: 'Wed',
    startTime: '18:00',
    durationMinutes: 60,
    capacity: 16,
    spotsRemaining: 0,
    waitlistCount: 4,
    level: 'Intermediate',
  },
  {
    id: 'cls-4',
    title: 'Rhythm Spin & Climb',
    modality: 'spinning',
    instructor: 'Sofia Chen',
    branch: 'Westside Club',
    day: 'Thu',
    startTime: '19:00',
    durationMinutes: 45,
    capacity: 24,
    spotsRemaining: 9,
    level: 'All Levels',
  },
  {
    id: 'cls-5',
    title: 'Muay Thai Striking Lab',
    modality: 'martial-arts',
    instructor: 'Coach Rafael Lima',
    branch: 'Westside Club',
    day: 'Fri',
    startTime: '20:00',
    durationMinutes: 60,
    capacity: 14,
    spotsRemaining: 3,
    level: 'Intermediate',
  },
]

const sampleSplits: WorkoutSplit[] = [
  {
    id: 'A',
    title: 'Upper Body Push & Core',
    focus: 'Chest, shoulders, triceps, and anterior core stability',
    estimatedMinutes: 50,
    coachName: 'Marcus Vance',
    exercises: [
      {
        id: 'ex-1',
        name: 'Barbell Bench Press',
        muscleGroup: 'Chest',
        sets: 4,
        reps: '8-10',
        loggedWeightKg: 75,
        restSeconds: 90,
        executionGuide:
          'Retract shoulder blades into the bench, lower bar to mid-chest with a 2-second eccentric, and drive feet into the floor.',
        videoUrl: 'https://studio.example.com/demos/bench-press',
      },
      {
        id: 'ex-2',
        name: 'Seated Dumbbell Overhead Press',
        muscleGroup: 'Shoulders',
        sets: 3,
        reps: '10-12',
        loggedWeightKg: 22,
        restSeconds: 60,
        executionGuide:
          'Brace your core, keep ribs stacked over pelvis, and press dumbbells overhead without flaring elbows excessively.',
      },
    ],
  },
  {
    id: 'B',
    title: 'Lower Body Power',
    focus: 'Quads, hamstrings, glutes, and calves',
    estimatedMinutes: 55,
    coachName: 'Marcus Vance',
    exercises: [
      {
        id: 'ex-3',
        name: 'Back Squat',
        muscleGroup: 'Quadriceps',
        sets: 4,
        reps: '6-8',
        loggedWeightKg: 100,
        restSeconds: 120,
        executionGuide:
          'Take a deep diaphragmatic breath before descending, track knees over toes, and hit parallel depth with a neutral spine.',
      },
    ],
  },
  {
    id: 'C',
    title: 'Upper Body Pull & Conditioning',
    focus: 'Back, biceps, rear delts, and metabolic finisher',
    estimatedMinutes: 45,
    coachName: 'Devon Brooks',
    exercises: [
      {
        id: 'ex-4',
        name: 'Weighted Pull-Up',
        muscleGroup: 'Back',
        sets: 3,
        reps: '8-10',
        loggedWeightKg: 10,
        restSeconds: 90,
        executionGuide:
          'Initiate each rep by depressing the scapulae, pull chest toward the bar, and lower under full control.',
      },
    ],
  },
]

const sampleAssessments: BodyAssessmentEntry[] = [
  {
    id: 'a-1',
    date: 'Jan 2026',
    weightKg: 82.4,
    bodyFatPercent: 21.5,
    leanMassKg: 64.7,
    waistCm: 88.0,
    chestCm: 101.0,
    thighCm: 58.0,
    bmi: 25.7,
  },
  {
    id: 'a-2',
    date: 'Mar 2026',
    weightKg: 80.1,
    bodyFatPercent: 18.9,
    leanMassKg: 65.0,
    waistCm: 85.0,
    chestCm: 102.0,
    thighCm: 58.5,
    bmi: 25.0,
  },
  {
    id: 'a-3',
    date: 'May 2026',
    weightKg: 78.6,
    bodyFatPercent: 16.8,
    leanMassKg: 65.4,
    waistCm: 82.5,
    chestCm: 103.5,
    thighCm: 59.2,
    bmi: 24.5,
    evaluatorName: 'Dr. Carla Mendes',
    notes: 'Strong recomposition trend: -3.8 kg fat mass while gaining +0.7 kg lean tissue.',
  },
]

const samplePlans: MembershipPlanOption[] = [
  {
    id: 'annual',
    name: 'Annual Black',
    billingCycle: 'Billed annually ($89/mo)',
    monthlyPrice: 89,
    perks: ['All studio branches', 'Unlimited group classes', 'Quarterly body assessment'],
  },
  {
    id: 'recurring',
    name: 'Monthly Flex',
    billingCycle: 'Recurring monthly, cancel anytime',
    monthlyPrice: 109,
    perks: ['Home branch access', 'Up to 12 group classes/mo', 'App workout tracking'],
  },
  {
    id: 'wellhub',
    name: 'Wellhub (Gympass)',
    billingCycle: 'Corporate benefit • Silver+ tier',
    monthlyPrice: 0,
    isPartner: true,
    perks: ['Daily 1-tap check-in', 'Strength & cardio floor', 'Selected group classes'],
  },
  {
    id: 'totalpass',
    name: 'TotalPass',
    billingCycle: 'Corporate benefit • TP3 tier',
    monthlyPrice: 0,
    isPartner: true,
    perks: ['Daily token check-in', 'Strength & Pilates studios', 'Multi-branch access'],
  },
]

export const ClassScheduleAndBooking: Story = {
  name: 'ClassScheduleBoard & SpotBooking',
  render: () => <ClassScheduleBoard sessions={sampleSessions} />,
}

export const StandaloneSpotBooking: Story = {
  name: 'SpotBooking (Standalone)',
  render: () => (
    <SpotBooking
      sessionId="cls-demo"
      classTitle="Reformer Pilates Core Flow"
      capacity={10}
      spotsRemaining={2}
      waitlistCount={0}
    />
  ),
}

export const WorkoutPlanAndTimer: Story = {
  name: 'WorkoutPlanSheet & RestTimer',
  render: () => <WorkoutPlanSheet splits={sampleSplits} />,
}

export const StandaloneRestTimer: Story = {
  name: 'RestTimer (Standalone)',
  render: () => <RestTimer initialSeconds={90} exerciseLabel="Barbell Bench Press" />,
}

export const BodyAssessmentAndMembership: Story = {
  name: 'BodyAssessment & MembershipPortal',
  render: () => (
    <Stack space={10}>
      <BodyAssessment memberName="Jordan Taylor" assessments={sampleAssessments} />
      <MembershipPortal
        memberName="Jordan Taylor"
        memberCode="FIT-2026-8842"
        currentTier="annual"
        plans={samplePlans}
      />
    </Stack>
  ),
}
