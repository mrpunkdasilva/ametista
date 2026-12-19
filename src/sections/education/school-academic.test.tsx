import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import {
  AcademicReportCard,
  SchoolEnrollmentFlow,
  TuitionPortalCard,
  type AcademicSubjectGrade,
  type TimetableSlot,
  type TuitionInstallment,
} from './school-academic'

const sampleSubjects: AcademicSubjectGrade[] = [
  {
    id: 'math',
    subject: 'Mathematics',
    teacher: 'Prof. Carlos Nogueira',
    n1: 8.5,
    n2: 9.0,
    absences: 2,
    status: 'approved',
  },
  {
    id: 'physics',
    subject: 'Physics',
    teacher: 'Prof. Marcos Tavares',
    n1: 5.5,
    n2: 6.2,
    absences: 4,
    status: 'recovery',
  },
]

const sampleTimetable: TimetableSlot[] = [
  {
    id: 'slot-1',
    timeLabel: '07:30 - 08:20',
    monday: 'Mathematics',
    tuesday: 'Portuguese',
    wednesday: 'Physics',
    thursday: 'Mathematics',
    friday: 'Chemistry',
  },
]

const sampleInstallments: TuitionInstallment[] = [
  {
    id: 'feb-2026',
    monthLabel: 'February 2026',
    dueDate: '2026-02-10',
    baseAmount: 1850,
    discountAmount: 462.5,
    finalAmount: 1387.5,
    status: 'paid',
  },
  {
    id: 'mar-2026',
    monthLabel: 'March 2026',
    dueDate: '2026-03-10',
    baseAmount: 1850,
    discountAmount: 462.5,
    finalAmount: 1387.5,
    status: 'open',
    pixCode: '000201PIXCODE123',
    boletoBarcode: '23793.38128 60000.000003 00001.387504 1 99850000138750',
  },
]

describe('School Academic & Secretariat Section', () => {
  it('completes multi-step enrollment in SchoolEnrollmentFlow and passes axe-core', async () => {
    const user = userEvent.setup()
    const onSubmitEnrollment = vi.fn()

    const { container } = render(
      <SchoolEnrollmentFlow onSubmitEnrollment={onSubmitEnrollment} />,
    )

    // Attempt to advance without required fields
    await user.click(screen.getByRole('button', { name: 'Continue' }))
    expect(screen.getByText('Missing information')).toBeInTheDocument()

    // Fill student & guardian data
    await user.type(screen.getByLabelText(/Student full name/i), 'Lucas Mendes')
    await user.type(screen.getByLabelText(/Guardian full name/i), 'Mariana Mendes')
    await user.click(screen.getByRole('button', { name: 'Continue' }))

    // Step 2: Shift & Class selection
    expect(screen.getByText('Select Preferred Shift')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Afternoon/i }))
    expect(screen.getByText(/Class C/i)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Continue' }))

    // Step 3: Documents & Submit
    expect(screen.getByText('Required Enrollment Documents')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Submit enrollment' }))

    expect(onSubmitEnrollment).toHaveBeenCalledWith(
      expect.objectContaining({
        studentName: 'Lucas Mendes',
        guardianName: 'Mariana Mendes',
        shiftId: 'afternoon',
        classId: 'class-c-afternoon',
      }),
    )
    expect(screen.getByText('Enrollment request submitted')).toBeInTheDocument()
    await expectNoA11yViolations(container)
  }, 15000)

  it('renders grades, status badges, and weekly timetable in AcademicReportCard', async () => {
    const { container } = render(
      <AcademicReportCard
        studentName="Lucas Mendes"
        studentId="2026-0481"
        gradeLabel="1st Year - High School"
        subjects={sampleSubjects}
        timetable={sampleTimetable}
      />,
    )

    expect(screen.getByText('Academic Report Card')).toBeInTheDocument()
    expect(screen.getAllByText('Mathematics').length).toBeGreaterThanOrEqual(1)
    expect(screen.getByText('8.8')).toBeInTheDocument()
    expect(screen.getByText('Approved')).toBeInTheDocument()
    expect(screen.getByText('Recovery')).toBeInTheDocument()
    expect(screen.getByText('07:30 - 08:20')).toBeInTheDocument()
    await expectNoA11yViolations(container)
  })

  it('renders scholarship discount, copyable Pix/Boleto codes, and receipt action in TuitionPortalCard', async () => {
    const user = userEvent.setup()
    const onDownloadReceipt = vi.fn()

    const { container } = render(
      <TuitionPortalCard
        studentName="Lucas Mendes"
        planLabel="High School Full-Time"
        scholarshipLabel="25% Merit Scholarship"
        installments={sampleInstallments}
        onDownloadReceipt={onDownloadReceipt}
      />,
    )

    expect(screen.getByText('25% Merit Scholarship')).toBeInTheDocument()
    expect(screen.getByText('000201PIXCODE123')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Copy Pix code' })).toBeInTheDocument()

    await user.click(screen.getByRole('tab', { name: /Boleto/i }))
    expect(
      screen.getByText('23793.38128 60000.000003 00001.387504 1 99850000138750'),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Copy boleto line' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Receipt' }))
    expect(onDownloadReceipt).toHaveBeenCalledWith('feb-2026')
    await expectNoA11yViolations(container)
  })
})
