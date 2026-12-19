import type { Meta, StoryObj } from '@storybook/react-vite'
import { Section } from '../layouts/section'
import {
  AcademicReportCard,
  SchoolEnrollmentFlow,
  TuitionPortalCard,
  type AcademicSubjectGrade,
  type TimetableSlot,
  type TuitionInstallment,
} from './school-academic'

const meta: Meta = {
  title: 'Solutions/Education/School Academic & Secretariat',
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'School secretariat and academic portal sections: multi-step student enrollment with shift/class selection and document upload, academic report card with N1/N2/Average grades and weekly timetable, and tuition portal with scholarship discounts and copyable Pix/Boleto codes.',
      },
    },
  },
}

export default meta

type Story = StoryObj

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
    id: 'portuguese',
    subject: 'Portuguese Language',
    teacher: 'Prof. Helena Costa',
    n1: 7.5,
    n2: 8.0,
    absences: 1,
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
  {
    id: 'history',
    subject: 'World History',
    teacher: 'Prof. Beatriz Alves',
    n1: 9.0,
    n2: 9.5,
    absences: 0,
    status: 'approved',
  },
  {
    id: 'chemistry',
    subject: 'Chemistry',
    teacher: 'Prof. André Ribeiro',
    n1: 7.0,
    n2: 7.4,
    absences: 2,
    status: 'approved',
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
  {
    id: 'slot-2',
    timeLabel: '08:20 - 09:10',
    monday: 'Mathematics',
    tuesday: 'World History',
    wednesday: 'Physics',
    thursday: 'Portuguese',
    friday: 'Chemistry',
  },
  {
    id: 'slot-3',
    timeLabel: '09:30 - 10:20',
    monday: 'Portuguese',
    tuesday: 'Chemistry',
    wednesday: 'World History',
    thursday: 'Physics Lab',
    friday: 'Mathematics',
  },
  {
    id: 'slot-4',
    timeLabel: '10:20 - 11:10',
    monday: 'World History',
    tuesday: 'English',
    wednesday: 'Mathematics',
    thursday: 'World History',
    friday: 'Portuguese',
  },
]

const sampleInstallments: TuitionInstallment[] = [
  {
    id: 'jan-2026',
    monthLabel: 'January 2026',
    dueDate: '2026-01-10',
    baseAmount: 1850,
    discountAmount: 462.5,
    finalAmount: 1387.5,
    status: 'paid',
  },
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
    status: 'overdue',
    pixCode:
      '00020126580014BR.GOV.BCB.PIX01369f2d8c7a-4b11-4f9e-b1c2-00001387505204000053039865802BR5919ESCOLA AMETISTA SA6009SAO PAULO62070503MAR6304A1B2',
    boletoBarcode: '23793.38128 60000.000003 00001.387504 1 99850000138750',
  },
  {
    id: 'apr-2026',
    monthLabel: 'April 2026',
    dueDate: '2026-04-10',
    baseAmount: 1850,
    discountAmount: 462.5,
    finalAmount: 1387.5,
    status: 'open',
    pixCode:
      '00020126580014BR.GOV.BCB.PIX01369f2d8c7a-4b11-4f9e-b1c2-00001387505204000053039865802BR5919ESCOLA AMETISTA SA6009SAO PAULO62070503APR6304C3D4',
    boletoBarcode: '23793.38128 60000.000004 00001.387504 2 99850000138750',
  },
]

export const EnrollmentFlow: Story = {
  render: () => (
    <Section container="lg" spacing="compact">
      <SchoolEnrollmentFlow
        mode="new"
        academicYear="2026"
        initialData={{
          studentName: 'Lucas Mendes Ferreira',
          guardianName: 'Mariana Mendes Ferreira',
          guardianEmail: 'mariana.ferreira@example.com',
        }}
      />
    </Section>
  ),
}

export const ReportCard: Story = {
  render: () => (
    <Section container="lg" spacing="compact">
      <AcademicReportCard
        studentName="Lucas Mendes Ferreira"
        studentId="2026-0481"
        gradeLabel="1st Year · High School"
        academicTerm="2026-t1"
        termOptions={[
          { value: '2026-t1', label: '1st Term · 2026' },
          { value: '2026-t2', label: '2nd Term · 2026' },
        ]}
        subjects={sampleSubjects}
        timetable={sampleTimetable}
      />
    </Section>
  ),
}

export const TuitionPortal: Story = {
  render: () => (
    <Section container="lg" spacing="compact">
      <TuitionPortalCard
        studentName="Lucas Mendes Ferreira"
        planLabel="High School Full-Time"
        scholarshipLabel="25% Merit Scholarship"
        installments={sampleInstallments}
      />
    </Section>
  ),
}
