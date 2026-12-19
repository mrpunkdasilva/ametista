import {
  Award,
  CheckCircle2,
  Clock,
  ExternalLink,
  RotateCcw,
  ShieldCheck,
  XCircle,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Alert } from '../../components/alert/alert'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card } from '../../components/card/card'
import { Checkbox } from '../../components/checkbox/checkbox'
import { CopyButton } from '../../components/copy-button/copy-button'
import { Divider } from '../../components/divider/divider'
import { FileUpload, type UploadedFileItem } from '../../components/file-upload/file-upload'
import { Input } from '../../components/input/input'
import { RadioGroup } from '../../components/radio-group/radio-group'
import { Stepper, type StepperStep } from '../../components/stepper/stepper'
import { Textarea } from '../../components/textarea/textarea'
import { Timeline, type TimelineItem } from '../../components/timeline/timeline'
import { cn } from '../../lib/cn'
import {
  Article,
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

export type QuizQuestionType = 'single-choice' | 'multiple-choice' | 'true-false' | 'short-answer'

export interface QuizQuestion {
  id: string
  type: QuizQuestionType
  prompt: string
  options?: readonly { value: string; label: string }[]
  correctAnswer: string | readonly string[]
  explanation: string
}

export interface QuizResultSummary {
  scorePercent: number
  correctCount: number
  totalQuestions: number
  passed: boolean
}

export interface QuizEngineProps {
  title: string
  questions: readonly QuizQuestion[]
  passingScore?: number
  timeLimitSeconds?: number
  onComplete?: (result: QuizResultSummary) => void
  onRetry?: () => void
  ariaLabel?: string
  className?: string
}

function formatTimer(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds))
  const mins = Math.floor(safe / 60)
  const secs = safe % 60
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

function isQuestionCorrect(
  question: QuizQuestion,
  answer: string | readonly string[] | undefined,
): boolean {
  if (answer === undefined) return false
  if (question.type === 'multiple-choice') {
    const expected = Array.isArray(question.correctAnswer)
      ? [...question.correctAnswer].sort()
      : [String(question.correctAnswer)]
    const actual = Array.isArray(answer) ? [...answer].sort() : [String(answer)]
    return expected.length === actual.length && expected.every((val, i) => val === actual[i])
  }
  const expectedText = String(question.correctAnswer).trim().toLowerCase()
  const actualText = String(answer).trim().toLowerCase()
  return expectedText.length > 0 && expectedText === actualText
}

/**
 * Interactive quiz and practice assessment engine with optional countdown timer,
 * Stepper navigation, single/multi-choice/true-false/short-answer questions,
 * cut-off score evaluation, and a commented answer key.
 */
export function QuizEngine({
  title,
  questions,
  passingScore = 70,
  timeLimitSeconds,
  onComplete,
  onRetry,
  ariaLabel = 'Quiz assessment',
  className,
}: QuizEngineProps) {
  const [currentStep, setCurrentStep] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string | string[]>>({})
  const [submitted, setSubmitted] = useState(false)
  const [remainingSeconds, setRemainingSeconds] = useState<number | undefined>(timeLimitSeconds)

  useEffect(() => {
    if (remainingSeconds === undefined || submitted) return
    if (remainingSeconds <= 0) {
      setSubmitted(true)
      return
    }
    const timer = window.setInterval(() => {
      setRemainingSeconds((prev) => (prev !== undefined && prev > 0 ? prev - 1 : 0))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [remainingSeconds, submitted])

  const steps: StepperStep[] = useMemo(
    () =>
      questions.map((q, index) => ({
        id: q.id,
        title: `Q${index + 1}`,
      })),
    [questions],
  )

  const currentQuestion = questions[currentStep]

  const resultSummary = useMemo<QuizResultSummary>(() => {
    const correctCount = questions.filter((q) => isQuestionCorrect(q, answers[q.id])).length
    const totalQuestions = questions.length
    const scorePercent = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0
    return {
      scorePercent,
      correctCount,
      totalQuestions,
      passed: scorePercent >= passingScore,
    }
  }, [questions, answers, passingScore])

  const handleSubmitQuiz = () => {
    setSubmitted(true)
    onComplete?.(resultSummary)
  }

  const handleResetQuiz = () => {
    setAnswers({})
    setCurrentStep(0)
    setSubmitted(false)
    setRemainingSeconds(timeLimitSeconds)
    onRetry?.()
  }

  const toggleMultiOption = (questionId: string, optionValue: string, checked: boolean) => {
    setAnswers((prev) => {
      const current = Array.isArray(prev[questionId]) ? (prev[questionId] as string[]) : []
      const next = checked
        ? Array.from(new Set([...current, optionValue]))
        : current.filter((v) => v !== optionValue)
      return { ...prev, [questionId]: next }
    })
  }

  if (submitted) {
    return (
      <Region aria-label={ariaLabel} className={cn('w-full', className)}>
        <Card className="p-6">
          <Stack space={6}>
            <Inline align="center" wrap className="justify-between">
              <Stack space={1}>
                <Heading level={2} className="text-xl font-bold text-am-foreground">
                  {title} — Results
                </Heading>
                <Text variant="body-small" color="muted">
                  Passing cut-off score: {passingScore}%
                </Text>
              </Stack>

              <Button
                variant="secondary"
                size="sm"
                startIcon={<RotateCcw aria-hidden="true" className="size-4" />}
                onClick={handleResetQuiz}
              >
                Try again
              </Button>
            </Inline>

            <Alert
              tone={resultSummary.passed ? 'success' : 'warning'}
              title={
                resultSummary.passed
                  ? `Approved with ${resultSummary.scorePercent}%`
                  : `Score ${resultSummary.scorePercent}% (Below ${passingScore}% cut-off)`
              }
            >
              You answered {resultSummary.correctCount} out of {resultSummary.totalQuestions}{' '}
              questions correctly.
            </Alert>

            <Stack space={4}>
              <Heading level={3} className="text-base font-semibold text-am-foreground">
                Commented Answer Key
              </Heading>

              <List className="space-y-3">
                {questions.map((question, index) => {
                  const userAnswer = answers[question.id]
                  const correct = isQuestionCorrect(question, userAnswer)
                  const formattedUser = Array.isArray(userAnswer)
                    ? userAnswer.join(', ') || 'No answer'
                    : userAnswer || 'No answer'
                  const formattedCorrect = Array.isArray(question.correctAnswer)
                    ? question.correctAnswer.join(', ')
                    : question.correctAnswer

                  return (
                    <ListItem key={question.id}>
                      <Card className="p-4">
                        <Stack space={2}>
                          <Inline align="start" space={2} className="justify-between">
                            <Text className="text-sm font-semibold text-am-foreground">
                              {index + 1}. {question.prompt}
                            </Text>
                            <Badge tone={correct ? 'success' : 'danger'}>
                              {correct ? (
                                <CheckCircle2 aria-hidden="true" className="size-3.5" />
                              ) : (
                                <XCircle aria-hidden="true" className="size-3.5" />
                              )}
                              {correct ? 'Correct' : 'Incorrect'}
                            </Badge>
                          </Inline>

                          <Text variant="caption" color="muted">
                            Your answer: {formattedUser} · Correct answer: {formattedCorrect}
                          </Text>

                          <Box className="rounded-am-md bg-am-surface-muted p-3">
                            <Text variant="body-small">{question.explanation}</Text>
                          </Box>
                        </Stack>
                      </Card>
                    </ListItem>
                  )
                })}
              </List>
            </Stack>
          </Stack>
        </Card>
      </Region>
    )
  }

  return (
    <Region aria-label={ariaLabel} className={cn('w-full', className)}>
      <Card className="p-6">
        <Stack space={6}>
          <Inline align="center" space={3} wrap className="justify-between">
            <Stack space={0.5}>
              <Heading level={2} className="text-xl font-bold text-am-foreground">
                {title}
              </Heading>
              <Text variant="caption" color="muted">
                Question {currentStep + 1} of {questions.length} · Cut-off: {passingScore}%
              </Text>
            </Stack>

            {remainingSeconds !== undefined ? (
              <Badge tone={remainingSeconds < 60 ? 'warning' : 'neutral'}>
                <Clock aria-hidden="true" className="size-3.5" />
                <Span className="font-mono">{formatTimer(remainingSeconds)}</Span>
              </Badge>
            ) : null}
          </Inline>

          <Stepper
            steps={steps}
            currentStep={currentStep}
            onStepClick={(index) => setCurrentStep(index)}
            ariaLabel="Quiz questions progress"
          />

          {currentQuestion ? (
            <Stack space={4}>
              <Heading level={3} className="text-base font-semibold text-am-foreground">
                {currentQuestion.prompt}
              </Heading>

              {currentQuestion.type === 'single-choice' || currentQuestion.type === 'true-false' ? (
                <RadioGroup
                  label={currentQuestion.prompt}
                  name={`quiz-${currentQuestion.id}`}
                  variant="card"
                  options={
                    currentQuestion.type === 'true-false'
                      ? [
                          { value: 'true', label: 'True' },
                          { value: 'false', label: 'False' },
                        ]
                      : [...(currentQuestion.options ?? [])]
                  }
                  value={
                    typeof answers[currentQuestion.id] === 'string'
                      ? (answers[currentQuestion.id] as string)
                      : ''
                  }
                  onValueChange={(val) =>
                    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: val }))
                  }
                />
              ) : null}

              {currentQuestion.type === 'multiple-choice' ? (
                <Stack space={2.5}>
                  {(currentQuestion.options ?? []).map((opt) => {
                    const selected = Array.isArray(answers[currentQuestion.id])
                      ? (answers[currentQuestion.id] as string[]).includes(opt.value)
                      : false
                    return (
                      <Checkbox
                        key={opt.value}
                        label={opt.label}
                        checked={selected}
                        onChange={(event) =>
                          toggleMultiOption(currentQuestion.id, opt.value, event.target.checked)
                        }
                      />
                    )
                  })}
                </Stack>
              ) : null}

              {currentQuestion.type === 'short-answer' ? (
                <Input
                  label="Your answer"
                  placeholder="Type your short answer..."
                  value={
                    typeof answers[currentQuestion.id] === 'string'
                      ? (answers[currentQuestion.id] as string)
                      : ''
                  }
                  onChange={(event) =>
                    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: event.target.value }))
                  }
                />
              ) : null}
            </Stack>
          ) : null}

          <Divider />

          <Inline align="center" className="justify-between">
            <Button
              variant="secondary"
              disabled={currentStep === 0}
              onClick={() => setCurrentStep((prev) => Math.max(0, prev - 1))}
            >
              Previous
            </Button>

            {currentStep < questions.length - 1 ? (
              <Button
                onClick={() => setCurrentStep((prev) => Math.min(questions.length - 1, prev + 1))}
              >
                Next question
              </Button>
            ) : (
              <Button onClick={handleSubmitQuiz}>Submit quiz</Button>
            )}
          </Inline>
        </Stack>
      </Card>
    </Region>
  )
}

export type AssignmentStatus =
  'not_submitted' | 'submitted' | 'under_review' | 'approved' | 'needs_revision'

export interface RubricCriterion {
  id: string
  criterion: string
  maxPoints: number
  awardedPoints?: number
  feedback?: string
}

export interface AssignmentSubmissionProps {
  title: string
  description: string
  dueDateLabel: string
  status: AssignmentStatus
  rubric: readonly RubricCriterion[]
  tutorComment?: string
  onSubmit?: (payload: { files: UploadedFileItem[]; externalUrl: string; notes: string }) => void
  ariaLabel?: string
  className?: string
}

const ASSIGNMENT_STEPS: Array<{ key: AssignmentStatus; title: string; description: string }> = [
  { key: 'not_submitted', title: 'Not submitted', description: 'Upload files or repository link' },
  { key: 'submitted', title: 'Submitted', description: 'Received by the learning platform' },
  { key: 'under_review', title: 'Under review', description: 'Tutor evaluating rubric criteria' },
  { key: 'approved', title: 'Approved', description: 'Competencies verified' },
]

/**
 * Assignment and project submission workspace featuring a status Timeline,
 * FileUpload + external link input, and a competency-based Rubric grading panel.
 */
export function AssignmentSubmission({
  title,
  description,
  dueDateLabel,
  status,
  rubric,
  tutorComment,
  onSubmit,
  ariaLabel = 'Assignment submission',
  className,
}: AssignmentSubmissionProps) {
  const [files, setFiles] = useState<UploadedFileItem[]>([])
  const [externalUrl, setExternalUrl] = useState('')
  const [notes, setNotes] = useState('')

  const statusOrder: Record<AssignmentStatus, number> = {
    not_submitted: 0,
    submitted: 1,
    under_review: 2,
    approved: 3,
    needs_revision: 3,
  }
  const currentIdx = statusOrder[status]

  const timelineItems: TimelineItem[] = ASSIGNMENT_STEPS.map((step, index) => {
    const isNeedsRevision = status === 'needs_revision' && index === 3
    return {
      id: step.key,
      title: isNeedsRevision ? 'Needs revision' : step.title,
      description: isNeedsRevision ? 'See rubric feedback below and resubmit' : step.description,
      status: isNeedsRevision
        ? 'error'
        : index < currentIdx
          ? 'completed'
          : index === currentIdx
            ? 'current'
            : 'upcoming',
    }
  })

  const totalMax = rubric.reduce((acc, item) => acc + item.maxPoints, 0)
  const totalAwarded = rubric.reduce((acc, item) => acc + (item.awardedPoints ?? 0), 0)
  const hasGrades = rubric.some((item) => item.awardedPoints !== undefined)

  return (
    <Region aria-label={ariaLabel} className={cn('w-full', className)}>
      <Grid columns={{ mobile: 1, tablet: 1, desktop: 3 }} space={6}>
        <Stack space={5} className="lg:col-span-2">
          <Card className="p-6">
            <Stack space={4}>
              <Inline align="center" wrap className="justify-between">
                <Heading level={2} className="text-xl font-bold text-am-foreground">
                  {title}
                </Heading>
                <Badge
                  tone={
                    status === 'approved'
                      ? 'success'
                      : status === 'needs_revision'
                        ? 'danger'
                        : 'primary'
                  }
                >
                  Due: {dueDateLabel}
                </Badge>
              </Inline>

              <Text variant="body-small" color="muted">
                {description}
              </Text>

              <Divider />

              <FileUpload
                label="Project files"
                hint="Upload PDF, ZIP, or screenshots (max 25MB)"
                accept=".pdf,.zip,.png,.jpg"
                multiple
                files={files}
                onFilesChange={setFiles}
              />

              <Input
                label="External repository or demo URL"
                placeholder="https://github.com/username/project"
                value={externalUrl}
                onChange={(event) => setExternalUrl(event.target.value)}
                prefix={<ExternalLink aria-hidden="true" className="size-4 text-am-muted" />}
              />

              <Textarea
                label="Submission notes"
                placeholder="Describe implementation decisions or instructions for the reviewer..."
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
              />

              <Inline className="justify-end">
                <Button
                  onClick={() => onSubmit?.({ files, externalUrl, notes })}
                  disabled={files.length === 0 && !externalUrl.trim()}
                >
                  Submit assignment
                </Button>
              </Inline>
            </Stack>
          </Card>

          <Card className="p-6">
            <Stack space={4}>
              <Inline align="center" className="justify-between">
                <Heading level={3} className="text-base font-semibold text-am-foreground">
                  Grading Rubric
                </Heading>
                {hasGrades ? (
                  <Badge tone="primary">
                    Score: {totalAwarded} / {totalMax}
                  </Badge>
                ) : (
                  <Text variant="caption" color="muted">
                    Max {totalMax} points
                  </Text>
                )}
              </Inline>

              <List className="divide-y divide-am-border rounded-am-md border border-am-border">
                {rubric.map((item) => (
                  <ListItem key={item.id} className="p-4">
                    <Stack space={1.5}>
                      <Inline align="center" className="justify-between">
                        <Text className="text-sm font-semibold text-am-foreground">
                          {item.criterion}
                        </Text>
                        <Badge tone="neutral">
                          {item.awardedPoints !== undefined
                            ? `${item.awardedPoints} / ${item.maxPoints} pts`
                            : `${item.maxPoints} pts`}
                        </Badge>
                      </Inline>
                      {item.feedback ? (
                        <Text variant="body-small" color="muted">
                          {item.feedback}
                        </Text>
                      ) : null}
                    </Stack>
                  </ListItem>
                ))}
              </List>

              {tutorComment ? (
                <Alert tone="info" title="Tutor feedback">
                  {tutorComment}
                </Alert>
              ) : null}
            </Stack>
          </Card>
        </Stack>

        <Card className="h-fit p-6">
          <Stack space={4}>
            <Heading level={3} className="text-base font-semibold text-am-foreground">
              Submission Status
            </Heading>
            <Timeline items={timelineItems} aria-label="Assignment review timeline" />
          </Stack>
        </Card>
      </Grid>
    </Region>
  )
}

export interface CertificateRecord {
  verificationCode: string
  studentName: string
  courseTitle: string
  workloadHours: number
  issuedAt: string
  instructorName: string
}

export interface CertificateViewerProps {
  certificate: CertificateRecord
  validCertificates?: readonly CertificateRecord[]
  onValidateCode?: (code: string) => CertificateRecord | null
  ariaLabel?: string
  className?: string
}

/**
 * Digital certificate viewer with workload metadata, copyable verification code
 * via CopyButton, and an interactive public authenticity validator.
 */
export function CertificateViewer({
  certificate,
  validCertificates = [],
  onValidateCode,
  ariaLabel = 'Certificate and authenticity validator',
  className,
}: CertificateViewerProps) {
  const [lookupCode, setLookupCode] = useState('')
  const [validationState, setValidationState] = useState<{
    checked: boolean
    match: CertificateRecord | null
  }>({ checked: false, match: null })

  const handleValidate = () => {
    const trimmed = lookupCode.trim()
    if (!trimmed) return

    if (onValidateCode) {
      setValidationState({ checked: true, match: onValidateCode(trimmed) })
      return
    }

    const pool = [certificate, ...validCertificates]
    const match =
      pool.find((item) => item.verificationCode.toLowerCase() === trimmed.toLowerCase()) ?? null
    setValidationState({ checked: true, match })
  }

  return (
    <Region aria-label={ariaLabel} className={cn('w-full', className)}>
      <Stack space={6}>
        <Article aria-label="Digital certificate">
          <Card className="border-2 border-am-primary/30 bg-am-surface p-8">
            <Stack space={6}>
              <Inline align="center" wrap className="justify-between">
                <Badge tone="primary" appearance="solid">
                  <Award aria-hidden="true" className="size-3.5" />
                  Verified Certificate
                </Badge>
                <Text variant="caption" color="muted">
                  Issued on {certificate.issuedAt}
                </Text>
              </Inline>

              <Stack space={2}>
                <Text variant="caption" color="muted" className="uppercase">
                  Certificate of Completion
                </Text>
                <Heading level={2} className="text-2xl font-bold text-am-foreground">
                  {certificate.studentName}
                </Heading>
                <Text color="muted">has successfully completed the course</Text>
                <Heading level={3} className="text-xl font-semibold text-am-primary">
                  {certificate.courseTitle}
                </Heading>
              </Stack>

              <Divider />

              <Inline align="center" space={4} wrap className="justify-between">
                <Stack space={0.5}>
                  <Text variant="caption" color="muted">
                    Workload
                  </Text>
                  <Text className="text-sm font-semibold text-am-foreground">
                    {certificate.workloadHours} hours
                  </Text>
                </Stack>

                <Stack space={0.5}>
                  <Text variant="caption" color="muted">
                    Instructor
                  </Text>
                  <Text className="text-sm font-semibold text-am-foreground">
                    {certificate.instructorName}
                  </Text>
                </Stack>

                <Stack space={1}>
                  <Text variant="caption" color="muted">
                    Verification Code
                  </Text>
                  <Inline space={2} align="center">
                    <Span className="rounded-am-sm bg-am-surface-muted px-2.5 py-1 font-mono text-xs font-semibold text-am-foreground">
                      {certificate.verificationCode}
                    </Span>
                    <CopyButton
                      value={certificate.verificationCode}
                      label="Copy code"
                      copiedLabel="Copied"
                    />
                  </Inline>
                </Stack>
              </Inline>
            </Stack>
          </Card>
        </Article>

        <Card className="p-6">
          <Stack space={4}>
            <Inline space={2} align="center">
              <ShieldCheck aria-hidden="true" className="size-5 text-am-primary" />
              <Heading level={3} className="text-base font-semibold text-am-foreground">
                Public Authenticity Validator
              </Heading>
            </Inline>

            <Inline space={3} align="end" wrap>
              <Box className="min-w-64 flex-1">
                <Input
                  label="Verification code"
                  placeholder="Enter certificate code (e.g. AMET-2026-8841)"
                  value={lookupCode}
                  onChange={(event) => setLookupCode(event.target.value)}
                />
              </Box>
              <Button onClick={handleValidate} disabled={!lookupCode.trim()}>
                Validate certificate
              </Button>
            </Inline>

            {validationState.checked ? (
              validationState.match ? (
                <Alert tone="success" title="Authentic certificate verified">
                  Issued to {validationState.match.studentName} for{' '}
                  {validationState.match.courseTitle} ({validationState.match.workloadHours}h) on{' '}
                  {validationState.match.issuedAt}.
                </Alert>
              ) : (
                <Alert tone="danger" title="Certificate not found">
                  No certificate matches the code &ldquo;{lookupCode.trim()}&rdquo;. Please check
                  and try again.
                </Alert>
              )
            ) : null}
          </Stack>
        </Card>
      </Stack>
    </Region>
  )
}
