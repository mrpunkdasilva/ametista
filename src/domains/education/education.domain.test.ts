import { describe, expect, it } from 'vitest'
import {
  assignmentStatusMeta,
  courseLevelMeta,
  evaluateQuizOutcome,
  formatCourseDuration,
  formatVideoTimestamp,
  studentEnrollmentStatusMeta,
} from './education.domain'

describe('EducationDomain', () => {
  it('formats course durations and video timestamps', () => {
    expect(formatCourseDuration(0)).toBe('0h')
    expect(formatCourseDuration(0.5)).toBe('30m')
    expect(formatCourseDuration(14)).toBe('14h')
    expect(formatCourseDuration(14.5)).toBe('14.5h')

    expect(formatVideoTimestamp(0)).toBe('00:00')
    expect(formatVideoTimestamp(185)).toBe('03:05')
    expect(formatVideoTimestamp(3665)).toBe('01:01:05')
  })

  it('evaluates quiz outcomes against passing cut-off score', () => {
    expect(evaluateQuizOutcome(7, 10, 70)).toEqual({ scorePercent: 70, passed: true })
    expect(evaluateQuizOutcome(6, 10, 70)).toEqual({ scorePercent: 60, passed: false })
    expect(evaluateQuizOutcome(0, 0, 70)).toEqual({ scorePercent: 0, passed: false })
  })

  it('exposes metadata maps for levels, assignments, and enrollment status', () => {
    expect(courseLevelMeta.beginner.label).toBe('Beginner')
    expect(assignmentStatusMeta.approved.tone).toBe('success')
    expect(studentEnrollmentStatusMeta.at_risk.tone).toBe('warning')
  })
})
