import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { AssignmentSubmission, CertificateViewer, QuizEngine } from './assessments-and-certificates'
import { CourseCatalog, SyllabusLanding } from './course-catalog'
import { CoursePlayerLayout, LessonQnA } from './course-player'
import { InstructorStudio, LiveCohorts, StudentProgressDashboard } from './dashboards-and-cohorts'

describe('Education Section', () => {
  it('filters courses by certificate and triggers onSelectCourse in CourseCatalog', async () => {
    const user = userEvent.setup()
    const onSelectCourse = vi.fn()

    const { container } = render(
      <CourseCatalog
        courses={[
          {
            id: 'c1',
            title: 'React Primitives',
            category: 'Frontend',
            level: 'beginner',
            durationHours: 4,
            language: 'English',
            hasCertificate: true,
            instructorName: 'Elena Vance',
            rating: 4.9,
            reviewCount: 120,
            priceLabel: '$49',
          },
          {
            id: 'c2',
            title: 'Git Basics',
            category: 'DevOps',
            level: 'beginner',
            durationHours: 2,
            language: 'English',
            hasCertificate: false,
            instructorName: 'Clara Souza',
            rating: 4.6,
            reviewCount: 45,
            priceLabel: 'Free',
          },
        ]}
        onSelectCourse={onSelectCourse}
      />,
    )

    await user.click(screen.getByRole('checkbox', { name: 'Certificate included' }))
    expect(screen.getByText('React Primitives')).toBeInTheDocument()
    expect(screen.queryByText('Git Basics')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'View syllabus for React Primitives' }))
    expect(onSelectCourse).toHaveBeenCalledWith('c1')
    await expectNoA11yViolations(container)
  })

  it('expands syllabus accordion and triggers free preview in SyllabusLanding', async () => {
    const user = userEvent.setup()
    const onPreviewLesson = vi.fn()

    const { container } = render(
      <SyllabusLanding
        title="TypeScript Architecture"
        subtitle="Strict types and domain modeling."
        category="Backend"
        level="advanced"
        durationHours={20}
        language="English"
        rating={4.8}
        reviewCount={95}
        studentsCount={1200}
        priceLabel="$89"
        instructor={{
          name: 'Marcus Chen',
          role: 'Staff Engineer',
          bio: 'TypeScript author.',
          coursesCount: 4,
          studentsCount: 9000,
          rating: 4.8,
        }}
        modules={[
          {
            id: 'm1',
            title: 'Type-Level Programming',
            durationLabel: '1h 10m',
            lessons: [
              {
                id: 'l1',
                title: 'Discriminated Unions',
                durationLabel: '14:00',
                isFreePreview: true,
              },
              { id: 'l2', title: 'Template Literals', durationLabel: '18:00' },
            ],
          },
        ]}
        onPreviewLesson={onPreviewLesson}
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Free preview' }))
    expect(onPreviewLesson).toHaveBeenCalledWith('l1', 'm1')
    await expectNoA11yViolations(container)
  })

  it('toggles playback, focus mode, notes, and lesson completion in CoursePlayerLayout', async () => {
    const user = userEvent.setup()
    const onToggleLessonComplete = vi.fn()
    const onAddNote = vi.fn()

    const { container } = render(
      <CoursePlayerLayout
        courseTitle="React Design Systems"
        activeLessonId="l1"
        activeLessonTitle="Semantic Landmarks"
        durationSeconds={600}
        durationLabel="10:00"
        modules={[
          {
            id: 'm1',
            title: 'Foundations',
            lessons: [
              { id: 'l1', title: 'Semantic Landmarks', durationLabel: '10:00', completed: false },
            ],
          },
        ]}
        onToggleLessonComplete={onToggleLessonComplete}
        onAddNote={onAddNote}
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Play lesson' }))
    expect(screen.getByRole('button', { name: 'Pause lesson' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )

    await user.click(screen.getByRole('checkbox', { name: 'Mark Semantic Landmarks completed' }))
    expect(onToggleLessonComplete).toHaveBeenCalledWith('l1', true)

    await user.click(screen.getByRole('tab', { name: /Notes/i }))
    await user.type(screen.getByLabelText(/Add note at/i), 'Use Region with aria-label')
    await user.click(screen.getByRole('button', { name: /Save note at/i }))
    expect(onAddNote).toHaveBeenCalledTimes(1)

    await expectNoA11yViolations(container)
  })

  it('filters unanswered questions and upvotes in LessonQnA', async () => {
    const user = userEvent.setup()
    const onToggleUpvote = vi.fn()

    const { container } = render(
      <LessonQnA
        lessonTitle="Semantic Landmarks"
        questions={[
          {
            id: 'q1',
            title: 'Answered question',
            body: 'Body 1',
            authorName: 'Ana',
            upvotes: 5,
            replies: [
              {
                id: 'r1',
                authorName: 'Elena',
                authorRole: 'instructor',
                body: 'Reply',
                createdAt: '1h ago',
                isAccepted: true,
              },
            ],
          },
          {
            id: 'q2',
            title: 'Pending question',
            body: 'Body 2',
            authorName: 'Bruno',
            upvotes: 1,
            replies: [],
          },
        ]}
        onToggleUpvote={onToggleUpvote}
      />,
    )

    await user.click(screen.getByRole('button', { name: /Unanswered/i }))
    expect(screen.getByText('Pending question')).toBeInTheDocument()
    expect(screen.queryByText('Answered question')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Upvote question/i }))
    expect(onToggleUpvote).toHaveBeenCalledWith('q2')
    await expectNoA11yViolations(container)
  })

  it('completes a quiz and displays commented answer key in QuizEngine', async () => {
    const user = userEvent.setup()
    const onComplete = vi.fn()

    const { container } = render(
      <QuizEngine
        title="Accessibility Quiz"
        passingScore={70}
        questions={[
          {
            id: 'q1',
            type: 'single-choice',
            prompt: 'Which attribute marks a toggle button?',
            options: [
              { value: 'aria-pressed', label: 'aria-pressed' },
              { value: 'aria-hidden', label: 'aria-hidden' },
            ],
            correctAnswer: 'aria-pressed',
            explanation: 'aria-pressed conveys toggle button state.',
          },
        ]}
        onComplete={onComplete}
      />,
    )

    await user.click(screen.getByRole('radio', { name: 'aria-pressed' }))
    await user.click(screen.getByRole('button', { name: 'Submit quiz' }))

    expect(onComplete).toHaveBeenCalledWith({
      scorePercent: 100,
      correctCount: 1,
      totalQuestions: 1,
      passed: true,
    })
    expect(screen.getByText('Commented Answer Key')).toBeInTheDocument()
    await expectNoA11yViolations(container)
  })

  it('submits assignment link and validates certificate code', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()

    const { container } = render(
      <>
        <AssignmentSubmission
          title="Capstone Project"
          description="Submit your repository."
          dueDateLabel="Dec 30"
          status="not_submitted"
          rubric={[{ id: 'r1', criterion: 'Tests', maxPoints: 100 }]}
          onSubmit={onSubmit}
        />
        <CertificateViewer
          certificate={{
            verificationCode: 'AMET-2026-001',
            studentName: 'Alex Rivera',
            courseTitle: 'React Design Systems',
            workloadHours: 14,
            issuedAt: 'Dec 17, 2026',
            instructorName: 'Elena Vance',
          }}
        />
      </>,
    )

    await user.type(
      screen.getByLabelText('External repository or demo URL'),
      'https://github.com/acme/repo',
    )
    await user.click(screen.getByRole('button', { name: 'Submit assignment' }))
    expect(onSubmit).toHaveBeenCalledTimes(1)

    await user.type(screen.getByLabelText('Verification code'), 'AMET-2026-001')
    await user.click(screen.getByRole('button', { name: 'Validate certificate' }))
    expect(screen.getByText('Authentic certificate verified')).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('renders LiveCohorts, StudentProgressDashboard, and InstructorStudio without a11y violations', async () => {
    const user = userEvent.setup()
    const onToggleAttendance = vi.fn()

    const { container } = render(
      <>
        <LiveCohorts
          timezoneLabel="UTC-3"
          sessions={[
            {
              id: 's1',
              title: 'Live Q&A',
              cohortName: 'Cohort 1',
              instructorName: 'Elena',
              dateIso: '2026-12-20',
              timeLabel: '19:00',
              isLive: true,
            },
          ]}
          attendees={[{ id: 'a1', name: 'Alex', present: false }]}
          onToggleAttendance={onToggleAttendance}
        />
        <StudentProgressDashboard
          studentName="Alex"
          streakDays={5}
          continueLearning={{
            courseId: 'c1',
            courseTitle: 'React Design Systems',
            lessonTitle: 'Landmarks',
            progressPercent: 50,
            remainingLabel: '2 lessons left',
          }}
          metrics={[{ id: 'm1', label: 'Weekly Hours', value: '6h' }]}
          weeklyStudyHours={[{ label: 'Mon', value: 2 }]}
          badges={[{ id: 'b1', title: 'Streak', earnedAt: 'Today' }]}
          gradebook={[
            {
              id: 'g1',
              subject: 'React',
              scoreLabel: '95%',
              status: 'approved',
              progressPercent: 100,
            },
          ]}
        />
        <InstructorStudio
          courseTitle="React Design Systems"
          revenueMetrics={[{ id: 'r1', label: 'Revenue', value: '$5,000' }]}
          curriculum={[
            {
              id: 'd1',
              title: 'Module 1',
              releaseRule: 'Immediate',
              attachmentsCount: 2,
              published: true,
            },
          ]}
          students={[
            {
              id: 'st1',
              name: 'Alex',
              email: 'alex@test.com',
              progressPercent: 80,
              lastActiveLabel: '1h ago',
              status: 'active',
            },
          ]}
          retentionData={[{ label: 'L1', value: 100 }]}
        />
      </>,
    )

    await user.click(screen.getByRole('checkbox', { name: 'Alex' }))
    expect(onToggleAttendance).toHaveBeenCalledWith('a1', true)
    await expectNoA11yViolations(container)
  })
})
