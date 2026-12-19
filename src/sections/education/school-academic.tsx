import { useMemo, useState } from 'react'
import { Alert } from '../../components/alert/alert'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card } from '../../components/card/card'
import { CopyButton } from '../../components/copy-button/copy-button'
import { DataTable, type DataTableColumn } from '../../components/data-table/data-table'
import { DatePicker } from '../../components/date-picker/date-picker'
import { Divider } from '../../components/divider/divider'
import { FileUpload, type UploadedFileItem } from '../../components/file-upload/file-upload'
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  BarcodeIcon,
  BoletoIcon,
  BookOpenIcon,
  CalendarIcon,
  CheckCircleIcon,
  ClockIcon,
  DocumentIcon,
  FileCheckIcon,
  GraduationCapIcon,
  PercentIcon,
  PixIcon,
  QrCodeIcon,
  ReceiptIcon,
} from '../../components/icon'
import { Input } from '../../components/input/input'
import { Select, type SelectOption } from '../../components/select/select'
import { Stepper, type StepperStep } from '../../components/stepper/stepper'
import { Table } from '../../components/table/table'
import { Tabs } from '../../components/tabs/tabs'
import { cn } from '../../lib/cn'
import {
  Box,
  Grid,
  Heading,
  Inline,
  List,
  ListItem,
  Region,
  Span,
  Stack,
  Text,
} from '../../primitives'

// ---------------------------------------------------------------------------
// 1. SchoolEnrollmentFlow
// ---------------------------------------------------------------------------

export type SchoolShiftId = 'morning' | 'afternoon' | 'full_time'

export interface SchoolShiftOption {
  id: SchoolShiftId
  label: string
  hoursLabel: string
}

export interface SchoolClassOption {
  id: string
  name: string
  shiftId: SchoolShiftId
  roomLabel: string
  teacherName: string
  availableSeats: number
}

export interface SchoolEnrollmentData {
  mode: 'new' | 'reenrollment'
  academicYear: string
  studentName: string
  birthDate?: string
  gradeLevel: string
  guardianName: string
  guardianEmail: string
  guardianPhone: string
  shiftId: SchoolShiftId
  classId: string
  documents: UploadedFileItem[]
}

export interface SchoolEnrollmentFlowProps {
  mode?: 'new' | 'reenrollment'
  academicYear?: string
  gradeOptions?: readonly SelectOption[]
  shifts?: readonly SchoolShiftOption[]
  classes?: readonly SchoolClassOption[]
  requiredDocuments?: readonly string[]
  initialData?: Partial<SchoolEnrollmentData>
  initialStep?: number
  onSubmitEnrollment?: (data: SchoolEnrollmentData) => void
  ariaLabel?: string
  className?: string
}

const DEFAULT_GRADE_OPTIONS: SelectOption[] = [
  { value: 'grade-1', label: '1st Grade - Elementary' },
  { value: 'grade-5', label: '5th Grade - Elementary' },
  { value: 'grade-9', label: '9th Grade - Middle School' },
  { value: 'high-1', label: '1st Year - High School' },
  { value: 'high-3', label: '3rd Year - High School' },
]

const DEFAULT_SHIFTS: SchoolShiftOption[] = [
  { id: 'morning', label: 'Morning', hoursLabel: '07:30 - 12:00' },
  { id: 'afternoon', label: 'Afternoon', hoursLabel: '13:00 - 17:30' },
  { id: 'full_time', label: 'Full-Time', hoursLabel: '07:30 - 16:30' },
]

const DEFAULT_CLASSES: SchoolClassOption[] = [
  {
    id: 'class-a-morning',
    name: 'Class A',
    shiftId: 'morning',
    roomLabel: 'Room 201',
    teacherName: 'Prof. Helena Costa',
    availableSeats: 8,
  },
  {
    id: 'class-b-morning',
    name: 'Class B',
    shiftId: 'morning',
    roomLabel: 'Room 204',
    teacherName: 'Prof. Rafael Lima',
    availableSeats: 3,
  },
  {
    id: 'class-c-afternoon',
    name: 'Class C',
    shiftId: 'afternoon',
    roomLabel: 'Room 105',
    teacherName: 'Prof. Camila Rocha',
    availableSeats: 11,
  },
  {
    id: 'class-d-full',
    name: 'Bilingual Full-Time',
    shiftId: 'full_time',
    roomLabel: 'Wing B · Lab 02',
    teacherName: 'Prof. Daniel Souza',
    availableSeats: 5,
  },
]

const DEFAULT_REQUIRED_DOCS = [
  'Student ID or Birth Certificate',
  'Guardian Proof of Residence',
  'Previous Academic Transcript',
]

const ENROLLMENT_STEPS: StepperStep[] = [
  {
    id: 'student-guardian',
    title: 'Student & Guardian',
    description: 'Personal and contact details',
  },
  {
    id: 'shift-class',
    title: 'Shift & Class',
    description: 'Schedule and classroom placement',
  },
  {
    id: 'documents',
    title: 'Documents',
    description: 'Required records upload',
  },
]

/**
 * Multi-step school enrollment and re-enrollment flow with student/guardian
 * details, shift and classroom selection, and document upload.
 */
export function SchoolEnrollmentFlow({
  mode = 'new',
  academicYear = '2026',
  gradeOptions = DEFAULT_GRADE_OPTIONS,
  shifts = DEFAULT_SHIFTS,
  classes = DEFAULT_CLASSES,
  requiredDocuments = DEFAULT_REQUIRED_DOCS,
  initialData,
  initialStep = 0,
  onSubmitEnrollment,
  ariaLabel = 'School enrollment flow',
  className,
}: SchoolEnrollmentFlowProps) {
  const [currentStep, setCurrentStep] = useState(
    Math.max(0, Math.min(initialStep, ENROLLMENT_STEPS.length - 1)),
  )
  const [studentName, setStudentName] = useState(initialData?.studentName ?? '')
  const [birthDate, setBirthDate] = useState<string | undefined>(initialData?.birthDate)
  const [gradeLevel, setGradeLevel] = useState(
    initialData?.gradeLevel ?? String(gradeOptions[0]?.value ?? ''),
  )
  const [guardianName, setGuardianName] = useState(initialData?.guardianName ?? '')
  const [guardianEmail, setGuardianEmail] = useState(initialData?.guardianEmail ?? '')
  const [guardianPhone, setGuardianPhone] = useState(initialData?.guardianPhone ?? '')
  const [shiftId, setShiftId] = useState<SchoolShiftId>(
    initialData?.shiftId ?? shifts[0]?.id ?? 'morning',
  )

  const filteredClasses = useMemo(
    () => classes.filter((item) => item.shiftId === shiftId),
    [classes, shiftId],
  )

  const [classId, setClassId] = useState<string>(
    initialData?.classId ?? filteredClasses[0]?.id ?? '',
  )
  const [documents, setDocuments] = useState<UploadedFileItem[]>(initialData?.documents ?? [])
  const [validationError, setValidationError] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState(false)

  const activeClass =
    classes.find((item) => item.id === classId) ?? filteredClasses[0] ?? classes[0]

  const handleSelectShift = (nextShiftId: SchoolShiftId) => {
    setShiftId(nextShiftId)
    const firstForShift = classes.find((item) => item.shiftId === nextShiftId)
    if (firstForShift) {
      setClassId(firstForShift.id)
    }
    setValidationError(null)
  }

  const handleNext = () => {
    if (currentStep === 0) {
      if (!studentName.trim() || !guardianName.trim()) {
        setValidationError('Please enter both the student name and guardian name to continue.')
        return
      }
    }
    if (currentStep === 1 && !activeClass) {
      setValidationError('Please select a shift and an available class to continue.')
      return
    }
    setValidationError(null)
    setCurrentStep((prev) => Math.min(prev + 1, ENROLLMENT_STEPS.length - 1))
  }

  const handleBack = () => {
    setValidationError(null)
    setCurrentStep((prev) => Math.max(prev - 1, 0))
  }

  const handleSubmit = () => {
    if (!studentName.trim() || !guardianName.trim()) {
      setValidationError('Student and guardian names are required before submitting.')
      setCurrentStep(0)
      return
    }
    setValidationError(null)
    setSubmitted(true)
    onSubmitEnrollment?.({
      mode,
      academicYear,
      studentName: studentName.trim(),
      birthDate,
      gradeLevel,
      guardianName: guardianName.trim(),
      guardianEmail: guardianEmail.trim(),
      guardianPhone: guardianPhone.trim(),
      shiftId,
      classId: activeClass?.id ?? '',
      documents,
    })
  }

  const selectedGradeLabel =
    gradeOptions.find((opt) => opt.value === gradeLevel)?.label ?? gradeLevel
  const selectedShiftLabel = shifts.find((s) => s.id === shiftId)?.label ?? shiftId

  return (
    <Region aria-label={ariaLabel} className={cn('w-full', className)}>
      <Card className="p-6">
        <Stack space={6}>
          <Inline align="center" space={3} wrap className="justify-between">
            <Inline align="center" space={3}>
              <Box className="flex size-10 items-center justify-center rounded-am-md bg-am-primary-soft text-am-primary">
                <GraduationCapIcon aria-hidden="true" className="size-5" />
              </Box>
              <Stack space={0.5}>
                <Heading level={2} className="text-xl font-bold text-am-foreground">
                  {mode === 'reenrollment' ? 'School Re-Enrollment' : 'School Enrollment'}
                </Heading>
                <Text variant="body-small" color="muted">
                  Complete student registration, select a class shift, and attach required records.
                </Text>
              </Stack>
            </Inline>

            <Badge tone="primary">Academic Year {academicYear}</Badge>
          </Inline>

          <Stepper
            steps={ENROLLMENT_STEPS}
            currentStep={currentStep}
            onStepClick={(index) => {
              setValidationError(null)
              setCurrentStep(index)
            }}
            ariaLabel="Enrollment steps"
          />

          <Divider />

          {validationError ? (
            <Alert tone="warning" title="Missing information">
              <Text variant="body-small">{validationError}</Text>
            </Alert>
          ) : null}

          {submitted ? (
            <Alert tone="success" title="Enrollment request submitted">
              <Text variant="body-small">
                Registration for {studentName || 'Student'} ({selectedGradeLabel},{' '}
                {selectedShiftLabel} · {activeClass?.name ?? 'Class'}) has been queued for
                secretariat verification.
              </Text>
            </Alert>
          ) : null}

          {currentStep === 0 ? (
            <Stack space={4}>
              <Heading level={3} className="text-base font-semibold text-am-foreground">
                Student &amp; Guardian Information
              </Heading>
              <Grid columns={{ mobile: 1, tablet: 2, desktop: 2 }} space={4}>
                <Input
                  label="Student full name"
                  placeholder="e.g. Lucas Mendes Ferreira"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  required
                />
                <DatePicker
                  label="Student birth date"
                  value={birthDate}
                  onChange={setBirthDate}
                  placeholder="Select birth date"
                />
                <Select
                  label="Grade level"
                  options={gradeOptions}
                  value={gradeLevel}
                  onValueChange={(nextValue) => {
                    if (nextValue) setGradeLevel(nextValue)
                  }}
                />
                <Input
                  label="Guardian full name"
                  placeholder="e.g. Mariana Mendes Ferreira"
                  value={guardianName}
                  onChange={(e) => setGuardianName(e.target.value)}
                  required
                />
                <Input
                  label="Guardian email"
                  type="email"
                  placeholder="mariana.ferreira@example.com"
                  value={guardianEmail}
                  onChange={(e) => setGuardianEmail(e.target.value)}
                />
                <Input
                  label="Guardian phone"
                  type="tel"
                  placeholder="(11) 99876-5432"
                  value={guardianPhone}
                  onChange={(e) => setGuardianPhone(e.target.value)}
                />
              </Grid>
            </Stack>
          ) : null}

          {currentStep === 1 ? (
            <Stack space={5}>
              <Stack space={2}>
                <Heading level={3} className="text-base font-semibold text-am-foreground">
                  Select Preferred Shift
                </Heading>
                <Grid columns={{ mobile: 1, tablet: 3, desktop: 3 }} space={3}>
                  {shifts.map((shift) => {
                    const isSelected = shift.id === shiftId
                    return (
                      <Button
                        key={shift.id}
                        variant={isSelected ? 'primary' : 'secondary'}
                        onClick={() => handleSelectShift(shift.id)}
                        aria-pressed={isSelected}
                        className="h-auto justify-start p-4 text-left"
                      >
                        <Stack space={0.5}>
                          <Inline align="center" space={2}>
                            <ClockIcon aria-hidden="true" className="size-4" />
                            <Span className="font-semibold">{shift.label}</Span>
                          </Inline>
                          <Span className="text-xs opacity-85">{shift.hoursLabel}</Span>
                        </Stack>
                      </Button>
                    )
                  })}
                </Grid>
              </Stack>

              <Stack space={2}>
                <Heading level={3} className="text-base font-semibold text-am-foreground">
                  Available Classes
                </Heading>
                <Grid columns={{ mobile: 1, tablet: 2, desktop: 2 }} space={3}>
                  {filteredClasses.map((cls) => {
                    const isSelected = activeClass?.id === cls.id
                    return (
                      <Card
                        key={cls.id}
                        className={cn(
                          'p-4 transition-colors',
                          isSelected
                            ? 'border-am-primary bg-am-primary-soft/30'
                            : 'border-am-border',
                        )}
                      >
                        <Stack space={3}>
                          <Inline align="center" space={2} className="justify-between">
                            <Stack space={0.5}>
                              <Text className="font-semibold text-am-foreground">
                                {cls.name} · {cls.roomLabel}
                              </Text>
                              <Text variant="caption" color="muted">
                                Homeroom: {cls.teacherName}
                              </Text>
                            </Stack>
                            <Badge tone={cls.availableSeats > 4 ? 'success' : 'warning'}>
                              {cls.availableSeats} seats left
                            </Badge>
                          </Inline>
                          <Button
                            size="sm"
                            variant={isSelected ? 'primary' : 'secondary'}
                            aria-pressed={isSelected}
                            onClick={() => setClassId(cls.id)}
                          >
                            {isSelected ? 'Selected class' : 'Select class'}
                          </Button>
                        </Stack>
                      </Card>
                    )
                  })}
                </Grid>
              </Stack>
            </Stack>
          ) : null}

          {currentStep === 2 ? (
            <Stack space={5}>
              <Stack space={2}>
                <Heading level={3} className="text-base font-semibold text-am-foreground">
                  Required Enrollment Documents
                </Heading>
                <List className="space-y-2 rounded-am-md border border-am-border bg-am-surface-muted/40 p-4">
                  {requiredDocuments.map((doc) => (
                    <ListItem key={doc}>
                      <Inline align="center" space={2}>
                        <DocumentIcon aria-hidden="true" className="size-4 text-am-primary" />
                        <Text variant="body-small">{doc}</Text>
                      </Inline>
                    </ListItem>
                  ))}
                </List>
              </Stack>

              <FileUpload
                label="Upload enrollment documents"
                accept=".pdf,image/*"
                multiple
                maxFiles={6}
                files={documents}
                onFilesChange={setDocuments}
                dropzoneTitle="Drag and drop enrollment documents"
                dropzoneDescription="PDF, JPG, or PNG files up to 10 MB each"
                browseLabel="Browse files"
              />

              <Box className="rounded-am-md border border-am-border bg-am-surface-muted/40 p-4">
                <Stack space={2}>
                  <Inline align="center" space={2}>
                    <FileCheckIcon aria-hidden="true" className="size-4 text-am-primary" />
                    <Text className="text-sm font-semibold text-am-foreground">
                      Enrollment Summary
                    </Text>
                  </Inline>
                  <Text variant="body-small" color="muted">
                    Student: {studentName || 'Not provided'} · Grade: {selectedGradeLabel} · Shift:{' '}
                    {selectedShiftLabel} ({activeClass?.name ?? 'No class'}) · Files attached:{' '}
                    {documents.length}
                  </Text>
                </Stack>
              </Box>
            </Stack>
          ) : null}

          <Divider />

          <Inline align="center" space={3} className="justify-between">
            <Button
              variant="secondary"
              onClick={handleBack}
              disabled={currentStep === 0}
              startIcon={<ArrowLeftIcon aria-hidden="true" className="size-4" />}
            >
              Back
            </Button>

            {currentStep < ENROLLMENT_STEPS.length - 1 ? (
              <Button
                onClick={handleNext}
                endIcon={<ArrowRightIcon aria-hidden="true" className="size-4" />}
              >
                Continue
              </Button>
            ) : (
              <Button
                onClick={handleSubmit}
                startIcon={<CheckCircleIcon aria-hidden="true" className="size-4" />}
              >
                Submit enrollment
              </Button>
            )}
          </Inline>
        </Stack>
      </Card>
    </Region>
  )
}

// ---------------------------------------------------------------------------
// 2. AcademicReportCard
// ---------------------------------------------------------------------------

export type SubjectGradeStatus = 'approved' | 'recovery' | 'failed' | 'in_progress'

export interface AcademicSubjectGrade {
  id: string
  subject: string
  teacher: string
  n1: number
  n2: number
  average?: number
  absences: number
  status: SubjectGradeStatus
}

export interface TimetableSlot {
  id: string
  timeLabel: string
  monday?: string
  tuesday?: string
  wednesday?: string
  thursday?: string
  friday?: string
}

export interface AcademicReportCardProps {
  studentName: string
  studentId: string
  gradeLabel: string
  academicTerm?: string
  termOptions?: readonly SelectOption[]
  onTermChange?: (term: string) => void
  subjects: readonly AcademicSubjectGrade[]
  timetable: readonly TimetableSlot[]
  ariaLabel?: string
  className?: string
}

const GRADE_STATUS_META: Record<
  SubjectGradeStatus,
  { label: string; tone: 'success' | 'warning' | 'danger' | 'primary' }
> = {
  approved: { label: 'Approved', tone: 'success' },
  recovery: { label: 'Recovery', tone: 'warning' },
  failed: { label: 'Failed', tone: 'danger' },
  in_progress: { label: 'In Progress', tone: 'primary' },
}

/**
 * Academic report card displaying N1/N2/Average grades, absences,
 * Approved/Recovery status badges, and a weekly class timetable.
 */
export function AcademicReportCard({
  studentName,
  studentId,
  gradeLabel,
  academicTerm = '2026-t1',
  termOptions,
  onTermChange,
  subjects,
  timetable,
  ariaLabel = 'Academic report card',
  className,
}: AcademicReportCardProps) {
  const [internalTerm, setInternalTerm] = useState(academicTerm)
  const activeTerm = onTermChange ? academicTerm : internalTerm

  const rowsWithAverage = useMemo(
    () =>
      subjects.map((item) => ({
        ...item,
        computedAverage:
          item.average !== undefined ? item.average : Number(((item.n1 + item.n2) / 2).toFixed(1)),
      })),
    [subjects],
  )

  const overallAverage = useMemo(() => {
    if (rowsWithAverage.length === 0) return '0.0'
    const sum = rowsWithAverage.reduce((acc, row) => acc + row.computedAverage, 0)
    return (sum / rowsWithAverage.length).toFixed(1)
  }, [rowsWithAverage])

  const totalAbsences = useMemo(
    () => rowsWithAverage.reduce((acc, row) => acc + row.absences, 0),
    [rowsWithAverage],
  )

  const recoveryCount = useMemo(
    () =>
      rowsWithAverage.filter((row) => row.status === 'recovery' || row.status === 'failed').length,
    [rowsWithAverage],
  )

  const columns: DataTableColumn<(typeof rowsWithAverage)[number]>[] = [
    {
      key: 'subject',
      header: 'Subject',
      sortable: true,
      sortValue: (row) => row.subject,
      cell: (row) => (
        <Stack space={0}>
          <Span className="font-medium text-am-foreground">{row.subject}</Span>
          <Span className="text-xs text-am-muted">{row.teacher}</Span>
        </Stack>
      ),
    },
    {
      key: 'n1',
      header: 'N1',
      numeric: true,
      sortable: true,
      sortValue: (row) => row.n1,
      cell: (row) => <Span className="tabular-nums">{row.n1.toFixed(1)}</Span>,
    },
    {
      key: 'n2',
      header: 'N2',
      numeric: true,
      sortable: true,
      sortValue: (row) => row.n2,
      cell: (row) => <Span className="tabular-nums">{row.n2.toFixed(1)}</Span>,
    },
    {
      key: 'computedAverage',
      header: 'Average',
      numeric: true,
      sortable: true,
      sortValue: (row) => row.computedAverage,
      cell: (row) => (
        <Span className="font-semibold tabular-nums text-am-foreground">
          {row.computedAverage.toFixed(1)}
        </Span>
      ),
    },
    {
      key: 'absences',
      header: 'Absences',
      numeric: true,
      sortable: true,
      sortValue: (row) => row.absences,
      cell: (row) => <Span className="tabular-nums">{row.absences}</Span>,
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      sortValue: (row) => row.status,
      cell: (row) => {
        const meta = GRADE_STATUS_META[row.status]
        return <Badge tone={meta.tone}>{meta.label}</Badge>
      },
    },
  ]

  return (
    <Region aria-label={ariaLabel} className={cn('w-full', className)}>
      <Card className="p-6">
        <Stack space={6}>
          <Inline align="center" space={4} wrap className="justify-between">
            <Inline align="center" space={3}>
              <Box className="flex size-10 items-center justify-center rounded-am-md bg-am-primary-soft text-am-primary">
                <BookOpenIcon aria-hidden="true" className="size-5" />
              </Box>
              <Stack space={0.5}>
                <Inline align="center" space={2} wrap>
                  <Heading level={2} className="text-xl font-bold text-am-foreground">
                    Academic Report Card
                  </Heading>
                  <Badge tone="neutral">ID {studentId}</Badge>
                  <Badge tone="primary">{gradeLabel}</Badge>
                </Inline>
                <Text variant="body-small" color="muted">
                  Student: {studentName}
                </Text>
              </Stack>
            </Inline>

            {termOptions && termOptions.length > 0 ? (
              <Box className="w-52">
                <Select
                  label="Academic term"
                  options={termOptions}
                  value={activeTerm}
                  onValueChange={(nextValue) => {
                    if (nextValue) {
                      setInternalTerm(nextValue)
                      onTermChange?.(nextValue)
                    }
                  }}
                />
              </Box>
            ) : null}
          </Inline>

          <Grid columns={{ mobile: 1, tablet: 3, desktop: 3 }} space={4}>
            <Box className="rounded-am-md border border-am-border bg-am-surface-muted/40 p-4">
              <Text variant="caption" color="muted">
                Overall Average
              </Text>
              <Text className="mt-1 text-2xl font-bold tabular-nums text-am-foreground">
                {overallAverage}
              </Text>
            </Box>
            <Box className="rounded-am-md border border-am-border bg-am-surface-muted/40 p-4">
              <Text variant="caption" color="muted">
                Total Absences
              </Text>
              <Text className="mt-1 text-2xl font-bold tabular-nums text-am-foreground">
                {totalAbsences}
              </Text>
            </Box>
            <Box className="rounded-am-md border border-am-border bg-am-surface-muted/40 p-4">
              <Text variant="caption" color="muted">
                Academic Standing
              </Text>
              <Box className="mt-2">
                <Badge tone={recoveryCount > 0 ? 'warning' : 'success'}>
                  {recoveryCount > 0
                    ? `${recoveryCount} subject(s) in recovery`
                    : 'All subjects approved'}
                </Badge>
              </Box>
            </Box>
          </Grid>

          <Stack space={3}>
            <Heading level={3} className="text-base font-semibold text-am-foreground">
              Grades &amp; Attendance
            </Heading>
            <DataTable
              data={rowsWithAverage}
              columns={columns}
              regionLabel="Academic grades and attendance table"
              striped
              emptyTitle="No grades published"
              emptyDescription="Subject grades will appear here once teachers finalize assessments."
            />
          </Stack>

          <Stack space={3}>
            <Inline align="center" space={2}>
              <CalendarIcon aria-hidden="true" className="size-4 text-am-primary" />
              <Heading level={3} className="text-base font-semibold text-am-foreground">
                Weekly Class Timetable
              </Heading>
            </Inline>

            <Table variant="bordered" regionLabel="Weekly class timetable">
              <Table.Header>
                <Table.Row>
                  <Table.Head>Time</Table.Head>
                  <Table.Head>Monday</Table.Head>
                  <Table.Head>Tuesday</Table.Head>
                  <Table.Head>Wednesday</Table.Head>
                  <Table.Head>Thursday</Table.Head>
                  <Table.Head>Friday</Table.Head>
                </Table.Row>
              </Table.Header>
              <Table.Body>
                {timetable.map((slot) => (
                  <Table.Row key={slot.id}>
                    <Table.Cell className="font-medium tabular-nums">{slot.timeLabel}</Table.Cell>
                    <Table.Cell>{slot.monday ?? '—'}</Table.Cell>
                    <Table.Cell>{slot.tuesday ?? '—'}</Table.Cell>
                    <Table.Cell>{slot.wednesday ?? '—'}</Table.Cell>
                    <Table.Cell>{slot.thursday ?? '—'}</Table.Cell>
                    <Table.Cell>{slot.friday ?? '—'}</Table.Cell>
                  </Table.Row>
                ))}
              </Table.Body>
            </Table>
          </Stack>
        </Stack>
      </Card>
    </Region>
  )
}

// ---------------------------------------------------------------------------
// 3. TuitionPortalCard
// ---------------------------------------------------------------------------

export type TuitionInstallmentStatus = 'paid' | 'open' | 'overdue'

export interface TuitionInstallment {
  id: string
  monthLabel: string
  dueDate: string
  baseAmount: number
  discountAmount: number
  finalAmount: number
  status: TuitionInstallmentStatus
  pixCode?: string
  boletoBarcode?: string
}

export interface TuitionPortalCardProps {
  studentName: string
  planLabel: string
  scholarshipLabel?: string
  currencySymbol?: string
  installments: readonly TuitionInstallment[]
  selectedInstallmentId?: string
  onSelectInstallment?: (installmentId: string) => void
  onDownloadReceipt?: (installmentId: string) => void
  ariaLabel?: string
  className?: string
}

const TUITION_STATUS_META: Record<
  TuitionInstallmentStatus,
  { label: string; tone: 'success' | 'primary' | 'danger' }
> = {
  paid: { label: 'Paid', tone: 'success' },
  open: { label: 'Open', tone: 'primary' },
  overdue: { label: 'Overdue', tone: 'danger' },
}

function formatCurrency(value: number, symbol: string): string {
  return `${symbol} ${value.toFixed(2).replace('.', ',')}`
}

/**
 * School tuition and financial portal showing monthly installments,
 * scholarship discounts, and copyable Pix / Boleto payment codes.
 */
export function TuitionPortalCard({
  studentName,
  planLabel,
  scholarshipLabel,
  currencySymbol = 'R$',
  installments,
  selectedInstallmentId,
  onSelectInstallment,
  onDownloadReceipt,
  ariaLabel = 'Tuition portal',
  className,
}: TuitionPortalCardProps) {
  const defaultOpen =
    installments.find((item) => item.status === 'overdue' || item.status === 'open')?.id ??
    installments[0]?.id ??
    ''

  const [internalSelectedId, setInternalSelectedId] = useState(defaultOpen)
  const activeId = selectedInstallmentId ?? internalSelectedId
  const activeInstallment = installments.find((item) => item.id === activeId) ?? installments[0]

  const totalSavings = useMemo(
    () => installments.reduce((acc, item) => acc + item.discountAmount, 0),
    [installments],
  )

  const openBalance = useMemo(
    () =>
      installments
        .filter((item) => item.status !== 'paid')
        .reduce((acc, item) => acc + item.finalAmount, 0),
    [installments],
  )

  const paidCount = useMemo(
    () => installments.filter((item) => item.status === 'paid').length,
    [installments],
  )

  const handleSelect = (id: string) => {
    setInternalSelectedId(id)
    onSelectInstallment?.(id)
  }

  return (
    <Region aria-label={ariaLabel} className={cn('w-full', className)}>
      <Card className="p-6">
        <Stack space={6}>
          <Inline align="center" space={4} wrap className="justify-between">
            <Inline align="center" space={3}>
              <Box className="flex size-10 items-center justify-center rounded-am-md bg-am-primary-soft text-am-primary">
                <ReceiptIcon aria-hidden="true" className="size-5" />
              </Box>
              <Stack space={0.5}>
                <Heading level={2} className="text-xl font-bold text-am-foreground">
                  Tuition &amp; Scholarships Portal
                </Heading>
                <Text variant="body-small" color="muted">
                  {studentName} · {planLabel}
                </Text>
              </Stack>
            </Inline>

            {scholarshipLabel ? (
              <Badge tone="success">
                <PercentIcon aria-hidden="true" className="size-3.5" />
                {scholarshipLabel}
              </Badge>
            ) : null}
          </Inline>

          <Grid columns={{ mobile: 1, tablet: 3, desktop: 3 }} space={4}>
            <Box className="rounded-am-md border border-am-border bg-am-surface-muted/40 p-4">
              <Text variant="caption" color="muted">
                Open Balance
              </Text>
              <Text className="mt-1 text-2xl font-bold tabular-nums text-am-foreground">
                {formatCurrency(openBalance, currencySymbol)}
              </Text>
            </Box>
            <Box className="rounded-am-md border border-am-border bg-am-surface-muted/40 p-4">
              <Text variant="caption" color="muted">
                Scholarship Savings
              </Text>
              <Text className="mt-1 text-2xl font-bold tabular-nums text-am-success">
                {formatCurrency(totalSavings, currencySymbol)}
              </Text>
            </Box>
            <Box className="rounded-am-md border border-am-border bg-am-surface-muted/40 p-4">
              <Text variant="caption" color="muted">
                Paid Installments
              </Text>
              <Text className="mt-1 text-2xl font-bold tabular-nums text-am-foreground">
                {paidCount}/{installments.length}
              </Text>
            </Box>
          </Grid>

          <Table variant="bordered" regionLabel="Monthly tuition installments">
            <Table.Header>
              <Table.Row>
                <Table.Head>Installment</Table.Head>
                <Table.Head>Due Date</Table.Head>
                <Table.Head className="text-right">Base</Table.Head>
                <Table.Head className="text-right">Scholarship</Table.Head>
                <Table.Head className="text-right">Net Amount</Table.Head>
                <Table.Head>Status</Table.Head>
                <Table.Head className="text-right">Action</Table.Head>
              </Table.Row>
            </Table.Header>
            <Table.Body>
              {installments.map((item) => {
                const statusMeta = TUITION_STATUS_META[item.status]
                const isSelected = activeInstallment?.id === item.id
                return (
                  <Table.Row key={item.id}>
                    <Table.Cell className="font-medium">{item.monthLabel}</Table.Cell>
                    <Table.Cell className="tabular-nums">{item.dueDate}</Table.Cell>
                    <Table.Cell className="text-right tabular-nums">
                      {formatCurrency(item.baseAmount, currencySymbol)}
                    </Table.Cell>
                    <Table.Cell className="text-right tabular-nums text-am-success">
                      -{formatCurrency(item.discountAmount, currencySymbol)}
                    </Table.Cell>
                    <Table.Cell className="text-right font-semibold tabular-nums">
                      {formatCurrency(item.finalAmount, currencySymbol)}
                    </Table.Cell>
                    <Table.Cell>
                      <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
                    </Table.Cell>
                    <Table.Cell className="text-right">
                      {item.status === 'paid' ? (
                        <Button
                          size="sm"
                          variant="tertiary"
                          onClick={() => onDownloadReceipt?.(item.id)}
                        >
                          Receipt
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant={isSelected ? 'primary' : 'secondary'}
                          aria-pressed={isSelected}
                          onClick={() => handleSelect(item.id)}
                        >
                          {isSelected ? 'Viewing codes' : 'Pay'}
                        </Button>
                      )}
                    </Table.Cell>
                  </Table.Row>
                )
              })}
            </Table.Body>
          </Table>

          {activeInstallment && activeInstallment.status !== 'paid' ? (
            <Box className="rounded-am-md border border-am-border bg-am-surface-muted/40 p-5">
              <Stack space={4}>
                <Inline align="center" space={3} wrap className="justify-between">
                  <Stack space={0.5}>
                    <Heading level={3} className="text-base font-semibold text-am-foreground">
                      Payment Details · {activeInstallment.monthLabel}
                    </Heading>
                    <Text variant="body-small" color="muted">
                      Due {activeInstallment.dueDate} · Net due:{' '}
                      {formatCurrency(activeInstallment.finalAmount, currencySymbol)}
                    </Text>
                  </Stack>
                  <Badge tone={TUITION_STATUS_META[activeInstallment.status].tone}>
                    {TUITION_STATUS_META[activeInstallment.status].label}
                  </Badge>
                </Inline>

                <Tabs
                  label="Tuition payment methods"
                  items={[
                    {
                      value: 'pix',
                      label: (
                        <Inline align="center" space={1.5}>
                          <PixIcon aria-hidden="true" className="size-4" />
                          <Span>Pix Copy &amp; Paste</Span>
                        </Inline>
                      ),
                      content: activeInstallment.pixCode ? (
                        <Stack space={3}>
                          <Inline align="center" space={2}>
                            <QrCodeIcon aria-hidden="true" className="size-5 text-am-primary" />
                            <Text variant="body-small" color="muted">
                              Instant settlement. Copy the Pix code below and paste it in your
                              banking app.
                            </Text>
                          </Inline>
                          <Box className="rounded-am-sm border border-am-border bg-am-surface p-3 font-mono text-xs break-all text-am-foreground">
                            {activeInstallment.pixCode}
                          </Box>
                          <Inline>
                            <CopyButton
                              value={activeInstallment.pixCode}
                              label="Copy Pix code"
                              copiedLabel="Pix copied"
                              variant="primary"
                            />
                          </Inline>
                        </Stack>
                      ) : (
                        <Text variant="body-small" color="muted">
                          Pix payment code is not available for this installment.
                        </Text>
                      ),
                    },
                    {
                      value: 'boleto',
                      label: (
                        <Inline align="center" space={1.5}>
                          <BoletoIcon aria-hidden="true" className="size-4" />
                          <Span>Boleto Bancário</Span>
                        </Inline>
                      ),
                      content: activeInstallment.boletoBarcode ? (
                        <Stack space={3}>
                          <Inline align="center" space={2}>
                            <BarcodeIcon aria-hidden="true" className="size-5 text-am-primary" />
                            <Text variant="body-small" color="muted">
                              Copy the digitable line below to pay via internet banking or ATM.
                            </Text>
                          </Inline>
                          <Box className="rounded-am-sm border border-am-border bg-am-surface p-3 font-mono text-xs break-all text-am-foreground">
                            {activeInstallment.boletoBarcode}
                          </Box>
                          <Inline>
                            <CopyButton
                              value={activeInstallment.boletoBarcode}
                              label="Copy boleto line"
                              copiedLabel="Boleto copied"
                              variant="primary"
                            />
                          </Inline>
                        </Stack>
                      ) : (
                        <Text variant="body-small" color="muted">
                          Boleto barcode is not available for this installment.
                        </Text>
                      ),
                    },
                  ]}
                />
              </Stack>
            </Box>
          ) : null}
        </Stack>
      </Card>
    </Region>
  )
}
