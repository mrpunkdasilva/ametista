import type {
  AssignmentStatus,
  CourseLevel,
  StudentEnrollmentStatus,
} from '../../sections/education'

export const courseLevelMeta: Record<
  CourseLevel,
  { label: string; tone: 'success' | 'primary' | 'warning' }
> = {
  beginner: { label: 'Beginner', tone: 'success' },
  intermediate: { label: 'Intermediate', tone: 'primary' },
  advanced: { label: 'Advanced', tone: 'warning' },
}

export const assignmentStatusMeta: Record<
  AssignmentStatus,
  { label: string; tone: 'neutral' | 'primary' | 'warning' | 'success' | 'danger' }
> = {
  not_submitted: { label: 'Not submitted', tone: 'neutral' },
  submitted: { label: 'Submitted', tone: 'primary' },
  under_review: { label: 'Under review', tone: 'warning' },
  approved: { label: 'Approved', tone: 'success' },
  needs_revision: { label: 'Needs revision', tone: 'danger' },
}

export const studentEnrollmentStatusMeta: Record<
  StudentEnrollmentStatus,
  { label: string; tone: 'success' | 'warning' | 'danger' }
> = {
  active: { label: 'Active', tone: 'success' },
  at_risk: { label: 'At risk', tone: 'warning' },
  overdue: { label: 'Overdue', tone: 'danger' },
}

/** Formats total course hours into a concise human-readable duration label. */
export function formatCourseDuration(hours: number): string {
  if (hours <= 0) return '0h'
  if (hours < 1) return `${Math.round(hours * 60)}m`
  return Number.isInteger(hours) ? `${hours}h` : `${hours.toFixed(1)}h`
}

/** Formats video seconds into mm:ss or hh:mm:ss timestamp strings. */
export function formatVideoTimestamp(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds))
  const hours = Math.floor(safe / 3600)
  const mins = Math.floor((safe % 3600) / 60)
  const secs = safe % 60
  if (hours > 0) {
    return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

/** Evaluates whether a quiz percentage meets the required passing cut-off score. */
export function evaluateQuizOutcome(
  correctCount: number,
  totalQuestions: number,
  passingScore = 70,
): { scorePercent: number; passed: boolean } {
  if (totalQuestions <= 0) return { scorePercent: 0, passed: false }
  const scorePercent = Math.round((correctCount / totalQuestions) * 100)
  return {
    scorePercent,
    passed: scorePercent >= passingScore,
  }
}

export * from '../../sections/education'
