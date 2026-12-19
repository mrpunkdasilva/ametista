import {
  Award,
  BookOpen,
  CalendarClock,
  Flame,
  GraduationCap,
  Play,
  Plus,
  Radio,
  Trophy,
  Users,
  Video,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card } from '../../components/card/card'
import { Chart, type ChartDatum } from '../../components/chart/chart'
import { Checkbox } from '../../components/checkbox/checkbox'
import { DataTable, type DataTableColumn } from '../../components/data-table/data-table'
import { DatePicker } from '../../components/date-picker/date-picker'
import { Divider } from '../../components/divider/divider'
import { EmptyState } from '../../components/empty-state/empty-state'
import { Input } from '../../components/input/input'
import { Progress } from '../../components/progress/progress'
import { Select, type SelectOption } from '../../components/select/select'
import { cn } from '../../lib/cn'
import { Box, Grid, Heading, Inline, List, ListItem, Region, Stack, Text } from '../../primitives'
import { MetricStrip } from '../data/metric-strip'
import type { StatCardProps } from '../data/stat-card'

export interface CohortSession {
  id: string
  title: string
  cohortName: string
  instructorName: string
  dateIso: string
  timeLabel: string
  countdownLabel?: string
  isLive?: boolean
  recordingAvailable?: boolean
  durationLabel?: string
}

export interface CohortAttendee {
  id: string
  name: string
  present: boolean
}

export interface LiveCohortsProps {
  timezoneLabel: string
  sessions: readonly CohortSession[]
  attendees?: readonly CohortAttendee[]
  selectedDate?: string
  onDateChange?: (date: string | undefined) => void
  onJoinSession?: (sessionId: string) => void
  onWatchRecording?: (sessionId: string) => void
  onToggleAttendance?: (attendeeId: string, present: boolean) => void
  ariaLabel?: string
  className?: string
}

/**
 * Synchronous live cohorts & mentoring calendar featuring DatePicker filtering,
 * timezone indicator, live room countdown, recordings repository, and attendance tracking.
 */
export function LiveCohorts({
  timezoneLabel,
  sessions,
  attendees = [],
  selectedDate,
  onDateChange,
  onJoinSession,
  onWatchRecording,
  onToggleAttendance,
  ariaLabel = 'Live cohorts and mentoring',
  className,
}: LiveCohortsProps) {
  const [internalDate, setInternalDate] = useState<string | undefined>(selectedDate)
  const activeDate = selectedDate !== undefined ? selectedDate : internalDate

  const handleDateChange = (nextDate: string | undefined) => {
    setInternalDate(nextDate)
    onDateChange?.(nextDate)
  }

  const filteredSessions = useMemo(() => {
    if (!activeDate) return sessions
    return sessions.filter((session) => session.dateIso === activeDate)
  }, [sessions, activeDate])

  const upcomingSessions = filteredSessions.filter((s) => !s.recordingAvailable)
  const recordedSessions = filteredSessions.filter((s) => s.recordingAvailable)
  const presentCount = attendees.filter((a) => a.present).length

  return (
    <Region aria-label={ariaLabel} className={cn('w-full', className)}>
      <Stack space={6}>
        <Inline align="end" space={4} wrap className="justify-between">
          <Stack space={1}>
            <Inline space={2} align="center">
              <Heading level={2} className="text-xl font-bold text-am-foreground">
                Live Cohorts &amp; Mentoring
              </Heading>
              <Badge tone="neutral">{timezoneLabel}</Badge>
            </Inline>
            <Text variant="body-small" color="muted">
              Join synchronous classes, review past recordings, and manage session attendance.
            </Text>
          </Stack>

          <Box className="w-64">
            <DatePicker
              label="Filter by session date"
              value={activeDate}
              onChange={handleDateChange}
              clearable
              placeholder="All upcoming dates"
            />
          </Box>
        </Inline>

        <Grid columns={{ mobile: 1, tablet: 1, desktop: 3 }} space={6}>
          <Stack space={5} className="lg:col-span-2">
            <Stack space={3}>
              <Heading level={3} className="text-base font-semibold text-am-foreground">
                Upcoming Live Sessions
              </Heading>

              {upcomingSessions.length === 0 ? (
                <EmptyState
                  title="No live sessions on this date"
                  description="Clear the date filter to view all scheduled mentoring sessions."
                  action={
                    activeDate ? (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => handleDateChange(undefined)}
                      >
                        Show all dates
                      </Button>
                    ) : undefined
                  }
                />
              ) : (
                <List className="space-y-3">
                  {upcomingSessions.map((session) => (
                    <ListItem key={session.id}>
                      <Card className="p-5">
                        <Inline align="center" space={4} wrap className="justify-between">
                          <Stack space={1.5}>
                            <Inline space={2} align="center" wrap>
                              <Badge tone={session.isLive ? 'danger' : 'primary'}>
                                <Radio aria-hidden="true" className="size-3.5" />
                                {session.isLive ? 'Live now' : session.cohortName}
                              </Badge>
                              {session.countdownLabel ? (
                                <Badge tone="warning">
                                  <CalendarClock aria-hidden="true" className="size-3.5" />
                                  {session.countdownLabel}
                                </Badge>
                              ) : null}
                            </Inline>
                            <Heading
                              level={4}
                              className="text-base font-semibold text-am-foreground"
                            >
                              {session.title}
                            </Heading>
                            <Text variant="caption" color="muted">
                              {session.dateIso} · {session.timeLabel} · Host:{' '}
                              {session.instructorName}
                            </Text>
                          </Stack>

                          <Button onClick={() => onJoinSession?.(session.id)}>
                            Join live room
                          </Button>
                        </Inline>
                      </Card>
                    </ListItem>
                  ))}
                </List>
              )}
            </Stack>

            {recordedSessions.length > 0 ? (
              <Stack space={3}>
                <Heading level={3} className="text-base font-semibold text-am-foreground">
                  Recordings Repository
                </Heading>
                <List className="divide-y divide-am-border rounded-am-md border border-am-border bg-am-surface">
                  {recordedSessions.map((rec) => (
                    <ListItem key={rec.id} className="p-4">
                      <Inline align="center" space={3} wrap className="justify-between">
                        <Inline space={3} align="center">
                          <Video aria-hidden="true" className="size-4 text-am-primary" />
                          <Stack space={0}>
                            <Text className="text-sm font-medium text-am-foreground">
                              {rec.title}
                            </Text>
                            <Text variant="caption" color="muted">
                              {rec.cohortName} · {rec.dateIso}
                              {rec.durationLabel ? ` · ${rec.durationLabel}` : ''}
                            </Text>
                          </Stack>
                        </Inline>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => onWatchRecording?.(rec.id)}
                        >
                          Watch recording
                        </Button>
                      </Inline>
                    </ListItem>
                  ))}
                </List>
              </Stack>
            ) : null}
          </Stack>

          <Card className="h-fit p-5">
            <Stack space={4}>
              <Inline align="center" className="justify-between">
                <Heading level={3} className="text-base font-semibold text-am-foreground">
                  Attendance Roll-Call
                </Heading>
                <Badge tone="neutral">
                  {presentCount}/{attendees.length} present
                </Badge>
              </Inline>

              {attendees.length === 0 ? (
                <Text variant="body-small" color="muted">
                  No students enrolled in this cohort session.
                </Text>
              ) : (
                <List className="space-y-2.5">
                  {attendees.map((attendee) => (
                    <ListItem key={attendee.id}>
                      <Checkbox
                        label={attendee.name}
                        checked={attendee.present}
                        onChange={(event) =>
                          onToggleAttendance?.(attendee.id, event.target.checked)
                        }
                      />
                    </ListItem>
                  ))}
                </List>
              )}
            </Stack>
          </Card>
        </Grid>
      </Stack>
    </Region>
  )
}

export interface ContinueLearningItem {
  courseId: string
  courseTitle: string
  lessonTitle: string
  progressPercent: number
  remainingLabel: string
}

export interface StudentBadgeItem {
  id: string
  title: string
  earnedAt: string
}

export interface GradebookEntry {
  id: string
  subject: string
  scoreLabel: string
  status: 'approved' | 'in_progress'
  progressPercent: number
}

export interface StudentProgressDashboardProps {
  studentName: string
  streakDays: number
  continueLearning: ContinueLearningItem
  metrics: readonly (StatCardProps & { id?: string })[]
  weeklyStudyHours: readonly ChartDatum[]
  badges: readonly StudentBadgeItem[]
  gradebook: readonly GradebookEntry[]
  onResumeCourse?: (courseId: string) => void
  ariaLabel?: string
  className?: string
}

/**
 * Gamified student progress dashboard with continue-learning card, study streak,
 * earned badges, KPI MetricStrip, weekly study hours Chart, and subject gradebook.
 */
export function StudentProgressDashboard({
  studentName,
  streakDays,
  continueLearning,
  metrics,
  weeklyStudyHours,
  badges,
  gradebook,
  onResumeCourse,
  ariaLabel = 'Student progress dashboard',
  className,
}: StudentProgressDashboardProps) {
  return (
    <Region aria-label={ariaLabel} className={cn('w-full', className)}>
      <Stack space={6}>
        <Inline align="center" space={3} wrap className="justify-between">
          <Stack space={0.5}>
            <Heading level={2} className="text-xl font-bold text-am-foreground">
              Welcome back, {studentName}
            </Heading>
            <Text variant="body-small" color="muted">
              Track your weekly study consistency, grades, and unlocked achievements.
            </Text>
          </Stack>

          <Badge tone="warning" appearance="solid">
            <Flame aria-hidden="true" className="size-3.5" />
            {streakDays}-day study streak
          </Badge>
        </Inline>

        <Card className="border border-am-primary/30 bg-am-surface p-6">
          <Inline align="center" space={4} wrap className="justify-between">
            <Stack space={2} className="min-w-64 flex-1">
              <Badge tone="primary">Continue learning</Badge>
              <Heading level={3} className="text-lg font-semibold text-am-foreground">
                {continueLearning.courseTitle}
              </Heading>
              <Text variant="body-small" color="muted">
                Next up: {continueLearning.lessonTitle} · {continueLearning.remainingLabel}
              </Text>
              <Progress
                label="Current course progress"
                value={continueLearning.progressPercent}
                showValue
              />
            </Stack>

            <Button
              size="lg"
              startIcon={<Play aria-hidden="true" className="size-4" />}
              onClick={() => onResumeCourse?.(continueLearning.courseId)}
            >
              Resume lesson
            </Button>
          </Inline>
        </Card>

        <MetricStrip items={metrics} label="Student learning metrics" />

        <Grid columns={{ mobile: 1, tablet: 1, desktop: 3 }} space={6}>
          <Box className="lg:col-span-2">
            <Chart
              type="bar"
              title="Weekly Study Hours"
              subtitle="Hours completed per day over the last 7 days"
              data={[...weeklyStudyHours]}
              formatValue={(v) => `${v}h`}
              height={240}
            />
          </Box>

          <Card className="p-5">
            <Stack space={4}>
              <Inline space={2} align="center">
                <Trophy aria-hidden="true" className="size-5 text-am-warning" />
                <Heading level={3} className="text-base font-semibold text-am-foreground">
                  Achievements
                </Heading>
              </Inline>

              {badges.length === 0 ? (
                <Text variant="body-small" color="muted">
                  Complete lessons and quizzes to unlock badges.
                </Text>
              ) : (
                <List className="space-y-2.5">
                  {badges.map((badge) => (
                    <ListItem key={badge.id} className="rounded-am-md bg-am-surface-muted p-3">
                      <Inline align="center" space={2} className="justify-between">
                        <Inline space={2} align="center">
                          <Award aria-hidden="true" className="size-4 text-am-primary" />
                          <Text className="text-sm font-medium text-am-foreground">
                            {badge.title}
                          </Text>
                        </Inline>
                        <Text variant="caption" color="muted">
                          {badge.earnedAt}
                        </Text>
                      </Inline>
                    </ListItem>
                  ))}
                </List>
              )}
            </Stack>
          </Card>
        </Grid>

        <Card className="p-5">
          <Stack space={4}>
            <Inline space={2} align="center">
              <GraduationCap aria-hidden="true" className="size-5 text-am-primary" />
              <Heading level={3} className="text-base font-semibold text-am-foreground">
                Subject Gradebook
              </Heading>
            </Inline>

            <List className="divide-y divide-am-border rounded-am-md border border-am-border">
              {gradebook.map((entry) => (
                <ListItem key={entry.id} className="p-4">
                  <Inline align="center" space={4} wrap className="justify-between">
                    <Stack space={1} className="min-w-48 flex-1">
                      <Text className="text-sm font-semibold text-am-foreground">
                        {entry.subject}
                      </Text>
                      <Progress
                        label={`${entry.subject} completion`}
                        value={entry.progressPercent}
                        showValue
                      />
                    </Stack>

                    <Inline space={3} align="center">
                      <Text className="text-sm font-bold text-am-foreground">
                        {entry.scoreLabel}
                      </Text>
                      <Badge tone={entry.status === 'approved' ? 'success' : 'neutral'}>
                        {entry.status === 'approved' ? 'Approved' : 'In progress'}
                      </Badge>
                    </Inline>
                  </Inline>
                </ListItem>
              ))}
            </List>
          </Stack>
        </Card>
      </Stack>
    </Region>
  )
}

export type StudentEnrollmentStatus = 'active' | 'at_risk' | 'overdue'

export interface InstructorStudentRow {
  id: string
  name: string
  email: string
  progressPercent: number
  lastActiveLabel: string
  status: StudentEnrollmentStatus
}

export interface DripCurriculumItem {
  id: string
  title: string
  releaseRule: string
  attachmentsCount: number
  published: boolean
}

export interface InstructorStudioProps {
  courseTitle: string
  revenueMetrics: readonly (StatCardProps & { id?: string })[]
  curriculum: readonly DripCurriculumItem[]
  students: readonly InstructorStudentRow[]
  retentionData: readonly ChartDatum[]
  onTogglePublishLesson?: (lessonId: string, published: boolean) => void
  onAddCurriculumLesson?: (payload: { title: string; releaseRule: string }) => void
  ariaLabel?: string
  className?: string
}

const STUDENT_FILTER_OPTIONS: SelectOption[] = [
  { label: 'All students', value: 'all' },
  { label: 'Active', value: 'active' },
  { label: 'At risk (< 30%)', value: 'at_risk' },
  { label: 'Overdue payment', value: 'overdue' },
]

const STUDENT_STATUS_BADGE: Record<
  StudentEnrollmentStatus,
  { label: string; tone: 'success' | 'warning' | 'danger' }
> = {
  active: { label: 'Active', tone: 'success' },
  at_risk: { label: 'At risk', tone: 'warning' },
  overdue: { label: 'Overdue', tone: 'danger' },
}

/**
 * Instructor studio and academic management workspace featuring a drip-content
 * curriculum builder, filterable student DataTable, drop-off retention Chart,
 * and instructor revenue metrics.
 */
export function InstructorStudio({
  courseTitle,
  revenueMetrics,
  curriculum,
  students,
  retentionData,
  onTogglePublishLesson,
  onAddCurriculumLesson,
  ariaLabel = 'Instructor studio',
  className,
}: InstructorStudioProps) {
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [newLessonTitle, setNewLessonTitle] = useState('')
  const [newReleaseRule, setNewReleaseRule] = useState('Day 14 after enrollment')
  const [localCurriculum, setLocalCurriculum] = useState<readonly DripCurriculumItem[]>(curriculum)

  const filteredStudents = useMemo(() => {
    if (statusFilter === 'all') return [...students]
    return students.filter((student) => student.status === statusFilter)
  }, [students, statusFilter])

  const studentColumns: DataTableColumn<InstructorStudentRow>[] = [
    {
      key: 'name',
      header: 'Student',
      sortable: true,
      cell: (row) => (
        <Stack space={0}>
          <Text className="text-sm font-semibold text-am-foreground">{row.name}</Text>
          <Text variant="caption" color="muted">
            {row.email}
          </Text>
        </Stack>
      ),
    },
    {
      key: 'progressPercent',
      header: 'Progress',
      sortable: true,
      cell: (row) => (
        <Box className="w-36">
          <Progress label={`${row.name} progress`} value={row.progressPercent} showValue />
        </Box>
      ),
    },
    {
      key: 'lastActiveLabel',
      header: 'Last active',
    },
    {
      key: 'status',
      header: 'Status',
      cell: (row) => {
        const meta = STUDENT_STATUS_BADGE[row.status]
        return <Badge tone={meta.tone}>{meta.label}</Badge>
      },
    },
  ]

  const handleAddLesson = () => {
    const title = newLessonTitle.trim()
    const releaseRule = newReleaseRule.trim() || 'Immediate'
    if (!title) return
    const item: DripCurriculumItem = {
      id: `drip-${Date.now()}`,
      title,
      releaseRule,
      attachmentsCount: 0,
      published: false,
    }
    setLocalCurriculum((prev) => [...prev, item])
    onAddCurriculumLesson?.({ title, releaseRule })
    setNewLessonTitle('')
  }

  const handleTogglePublish = (lessonId: string) => {
    setLocalCurriculum((prev) =>
      prev.map((item) => {
        if (item.id !== lessonId) return item
        const nextPublished = !item.published
        onTogglePublishLesson?.(lessonId, nextPublished)
        return { ...item, published: nextPublished }
      }),
    )
  }

  return (
    <Region aria-label={ariaLabel} className={cn('w-full', className)}>
      <Stack space={6}>
        <Stack space={1}>
          <Inline space={2} align="center">
            <BookOpen aria-hidden="true" className="size-5 text-am-primary" />
            <Heading level={2} className="text-xl font-bold text-am-foreground">
              Instructor Studio — {courseTitle}
            </Heading>
          </Inline>
          <Text variant="body-small" color="muted">
            Manage drip-content schedules, monitor student retention, and track cohort revenue.
          </Text>
        </Stack>

        <MetricStrip items={revenueMetrics} label="Instructor revenue and engagement" />

        <Grid columns={{ mobile: 1, tablet: 1, desktop: 2 }} space={6}>
          <Card className="p-5">
            <Stack space={4}>
              <Heading level={3} className="text-base font-semibold text-am-foreground">
                Drip-Content Curriculum Builder
              </Heading>

              <List className="divide-y divide-am-border rounded-am-md border border-am-border">
                {localCurriculum.map((item) => (
                  <ListItem key={item.id} className="p-3.5">
                    <Inline align="center" space={3} wrap className="justify-between">
                      <Stack space={0.5}>
                        <Text className="text-sm font-medium text-am-foreground">{item.title}</Text>
                        <Text variant="caption" color="muted">
                          Release: {item.releaseRule} · {item.attachmentsCount} attachments
                        </Text>
                      </Stack>

                      <Button
                        variant={item.published ? 'secondary' : 'tertiary'}
                        size="sm"
                        aria-pressed={item.published}
                        onClick={() => handleTogglePublish(item.id)}
                      >
                        {item.published ? 'Published' : 'Draft'}
                      </Button>
                    </Inline>
                  </ListItem>
                ))}
              </List>

              <Divider />

              <Grid columns={{ mobile: 1, tablet: 2, desktop: 2 }} space={3}>
                <Input
                  label="New lesson title"
                  placeholder="e.g. Module 4: Deployment"
                  value={newLessonTitle}
                  onChange={(event) => setNewLessonTitle(event.target.value)}
                />
                <Input
                  label="Drip release schedule"
                  placeholder="e.g. Day 14 after enrollment"
                  value={newReleaseRule}
                  onChange={(event) => setNewReleaseRule(event.target.value)}
                />
              </Grid>

              <Inline className="justify-end">
                <Button
                  size="sm"
                  startIcon={<Plus aria-hidden="true" className="size-4" />}
                  onClick={handleAddLesson}
                  disabled={!newLessonTitle.trim()}
                >
                  Add drip lesson
                </Button>
              </Inline>
            </Stack>
          </Card>

          <Chart
            type="line"
            title="Lesson Drop-off Retention"
            subtitle="Percentage of enrolled students reaching each lesson"
            data={[...retentionData]}
            formatValue={(v) => `${v}%`}
            max={100}
            height={280}
          />
        </Grid>

        <Card className="p-5">
          <Stack space={4}>
            <Inline align="end" space={4} wrap className="justify-between">
              <Inline space={2} align="center">
                <Users aria-hidden="true" className="size-5 text-am-primary" />
                <Heading level={3} className="text-base font-semibold text-am-foreground">
                  Enrolled Students
                </Heading>
              </Inline>

              <Box className="w-56">
                <Select
                  label="Filter by student status"
                  options={STUDENT_FILTER_OPTIONS}
                  value={statusFilter}
                  onValueChange={(val) => setStatusFilter(val ?? 'all')}
                />
              </Box>
            </Inline>

            <DataTable
              data={filteredStudents}
              columns={studentColumns}
              getRowId={(row) => row.id}
              regionLabel="Enrolled students table"
            />
          </Stack>
        </Card>
      </Stack>
    </Region>
  )
}
