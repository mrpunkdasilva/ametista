import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Section } from '../layouts/section'
import { AssignmentSubmission, CertificateViewer, QuizEngine } from './assessments-and-certificates'
import { CourseCatalog, SyllabusLanding } from './course-catalog'
import { CoursePlayerLayout, LessonQnA } from './course-player'
import { InstructorStudio, LiveCohorts, StudentProgressDashboard } from './dashboards-and-cohorts'

const meta: Meta = {
  title: 'Solutions/Education/LMS & Courses',
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Education and LMS components for course catalogs, syllabus landing pages, accessible video classroom players, lesson Q&A, quizzes, rubric assignments, certificates, live cohorts, student progress dashboards, and instructor studios.',
      },
    },
  },
}

export default meta

type Story = StoryObj

const sampleCourses = [
  {
    id: 'react-arch',
    title: 'Accessible React Design Systems',
    subtitle: 'Build WCAG 2.2 AA component libraries with strict semantic primitives.',
    category: 'Frontend',
    level: 'intermediate' as const,
    durationHours: 14,
    language: 'English',
    hasCertificate: true,
    instructorName: 'Elena Vance',
    rating: 4.9,
    reviewCount: 412,
    studentsCount: 3820,
    priceLabel: '$79',
    originalPriceLabel: '$129',
    tags: ['react', 'accessibility', 'design-system'],
  },
  {
    id: 'ts-patterns',
    title: 'TypeScript Strict Architecture',
    subtitle: 'Master discriminated unions, type-safe state machines, and zero-any APIs.',
    category: 'Backend',
    level: 'advanced' as const,
    durationHours: 24,
    language: 'English',
    hasCertificate: true,
    instructorName: 'Marcus Chen',
    rating: 4.8,
    reviewCount: 289,
    studentsCount: 2150,
    priceLabel: '$99',
    tags: ['typescript', 'architecture'],
  },
  {
    id: 'git-basics',
    title: 'Git & Collaborative Workflows',
    subtitle: 'Branching, rebasing, and code review habits for modern engineering teams.',
    category: 'DevOps',
    level: 'beginner' as const,
    durationHours: 4,
    language: 'Portuguese',
    hasCertificate: false,
    instructorName: 'Clara Souza',
    rating: 4.7,
    reviewCount: 165,
    studentsCount: 5400,
    priceLabel: 'Free',
    tags: ['git', 'devops'],
  },
]

const sampleTracks = [
  {
    id: 'fullstack-track',
    title: 'Fullstack Cloud Engineer',
    description: 'End-to-end engineering path from UI primitives to production deployment.',
    steps: ['Frontend', 'Backend', 'DevOps'],
    totalHours: 42,
    coursesCount: 3,
  },
]

export const CatalogAndSyllabus: Story = {
  render: () => (
    <Section title="Course Catalog & Career Tracks">
      <CourseCatalog courses={sampleCourses} careerTracks={sampleTracks} />
    </Section>
  ),
}

export const SyllabusDetail: Story = {
  render: () => (
    <Section title="Course Syllabus">
      <SyllabusLanding
        title="Accessible React Design Systems"
        subtitle="Build WCAG 2.2 AA component libraries with strict semantic primitives and automated axe-core testing."
        category="Frontend"
        level="intermediate"
        durationHours={14}
        language="English"
        rating={4.9}
        reviewCount={412}
        studentsCount={3820}
        priceLabel="$79"
        originalPriceLabel="$129"
        instructor={{
          name: 'Elena Vance',
          role: 'Principal Design Systems Engineer',
          bio: '10+ years building enterprise UI foundations and accessibility tooling.',
          initials: 'EV',
          coursesCount: 6,
          studentsCount: 18400,
          rating: 4.9,
        }}
        modules={[
          {
            id: 'mod-1',
            title: 'Semantic Primitives & Tokens',
            description: 'Structuring surfaces, typography, and spacing without raw HTML.',
            durationLabel: '1h 45m',
            lessons: [
              {
                id: 'l1',
                title: 'Why semantic landmarks matter',
                durationLabel: '12:30',
                isFreePreview: true,
              },
              {
                id: 'l2',
                title: 'Designing token-driven surfaces',
                durationLabel: '18:10',
                isFreePreview: true,
              },
              { id: 'l3', title: 'Keyboard focus management', durationLabel: '22:00' },
            ],
          },
          {
            id: 'mod-2',
            title: 'Automated Accessibility Testing',
            durationLabel: '2h 15m',
            lessons: [
              { id: 'l4', title: 'Integrating axe-core in Vitest', durationLabel: '19:40' },
              { id: 'l5', title: 'Auditing ARIA states in Storybook', durationLabel: '25:15' },
            ],
          },
        ]}
        careerTrackName="Career Track: Fullstack Cloud Engineer"
        careerTrackSteps={[
          { id: 's1', title: 'Frontend', status: 'completed' },
          { id: 's2', title: 'Backend', status: 'current' },
          { id: 's3', title: 'DevOps', status: 'upcoming' },
        ]}
      />
    </Section>
  ),
}

function ClassroomPlayerDemo() {
  const [activeLessonId, setActiveLessonId] = useState('l1')
  const [modules, setModules] = useState([
    {
      id: 'm1',
      title: 'Foundations',
      lessons: [
        { id: 'l1', title: 'Semantic Landmarks', durationLabel: '12:30', completed: true },
        {
          id: 'l2',
          title: 'Focus & Keyboard Navigation',
          durationLabel: '18:10',
          completed: false,
        },
      ],
    },
  ])

  return (
    <Section title="Classroom & Q&A">
      <CoursePlayerLayout
        courseTitle="Accessible React Design Systems"
        activeLessonId={activeLessonId}
        activeLessonTitle="Semantic Landmarks"
        durationSeconds={750}
        durationLabel="12:30"
        chapters={[
          { id: 'c1', title: 'Intro', timestampSeconds: 0, timestampLabel: '00:00' },
          { id: 'c2', title: 'Region vs Article', timestampSeconds: 185, timestampLabel: '03:05' },
        ]}
        transcript={[
          {
            id: 't1',
            timestampSeconds: 0,
            timestampLabel: '00:00',
            text: 'Welcome to semantic landmarks in React.',
          },
          {
            id: 't2',
            timestampSeconds: 185,
            timestampLabel: '03:05',
            text: 'Use Region with aria-label for major sections.',
          },
        ]}
        modules={modules}
        materials={[
          { id: 'mat-1', title: 'WCAG 2.2 AA Checklist.pdf', type: 'pdf', sizeOrHost: '1.2 MB' },
          { id: 'mat-2', title: 'Starter Repository', type: 'repo', sizeOrHost: 'GitHub' },
        ]}
        notes={[
          {
            id: 'n1',
            timestampSeconds: 185,
            timestampLabel: '03:05',
            content: 'Remember to label every Region landmark.',
          },
        ]}
        onSelectLesson={setActiveLessonId}
        onToggleLessonComplete={(lessonId, completed) =>
          setModules((prev) =>
            prev.map((m) => ({
              ...m,
              lessons: m.lessons.map((l) => (l.id === lessonId ? { ...l, completed } : l)),
            })),
          )
        }
      />

      <LessonQnA
        className="mt-8"
        lessonTitle="Semantic Landmarks"
        currentVideoSeconds={185}
        currentVideoLabel="03:05"
        questions={[
          {
            id: 'q1',
            title: 'When should we prefer Article over Region?',
            body: 'If a card represents a self-contained course or post, is Article better?',
            authorName: 'Lucas M.',
            authorInitials: 'LM',
            timestampSeconds: 185,
            timestampLabel: '03:05',
            upvotes: 14,
            hasAcceptedAnswer: true,
            replies: [
              {
                id: 'r1',
                authorName: 'Elena Vance',
                authorRole: 'instructor',
                body: 'Yes! Use Article for self-contained compositions and Region for thematic page sections.',
                createdAt: '2h ago',
                isAccepted: true,
              },
            ],
          },
        ]}
      />
    </Section>
  )
}

export const ClassroomPlayerAndQnA: Story = {
  render: () => <ClassroomPlayerDemo />,
}

export const AssessmentsAndCertificates: Story = {
  render: () => (
    <Section title="Quiz, Assignment & Certificate">
      <QuizEngine
        title="Module 1 Assessment"
        passingScore={70}
        timeLimitSeconds={300}
        questions={[
          {
            id: 'q1',
            type: 'single-choice',
            prompt: 'Which attribute communicates toggle state on a button?',
            options: [
              { value: 'aria-pressed', label: 'aria-pressed' },
              { value: 'aria-hidden', label: 'aria-hidden' },
            ],
            correctAnswer: 'aria-pressed',
            explanation: 'aria-pressed communicates whether a toggle button is currently pressed.',
          },
          {
            id: 'q2',
            type: 'true-false',
            prompt: 'Every Region landmark should have an accessible label.',
            correctAnswer: 'true',
            explanation: 'Labeling regions helps screen reader users distinguish landmarks.',
          },
        ]}
      />

      <AssignmentSubmission
        className="mt-8"
        title="Capstone: Build an Accessible Course Card"
        description="Submit your component implementation and unit tests."
        dueDateLabel="Dec 24, 2026"
        status="under_review"
        rubric={[
          {
            id: 'r1',
            criterion: 'Semantic HTML & Primitives',
            maxPoints: 40,
            awardedPoints: 38,
            feedback: 'Great landmark usage.',
          },
          {
            id: 'r2',
            criterion: 'WCAG 2.2 AA & axe-core',
            maxPoints: 60,
            awardedPoints: 56,
            feedback: 'Zero violations.',
          },
        ]}
        tutorComment="Excellent structure and keyboard support."
      />

      <CertificateViewer
        className="mt-8"
        certificate={{
          verificationCode: 'AMET-2026-8841',
          studentName: 'Alex Rivera',
          courseTitle: 'Accessible React Design Systems',
          workloadHours: 14,
          issuedAt: 'December 17, 2026',
          instructorName: 'Elena Vance',
        }}
      />
    </Section>
  ),
}

function DashboardsAndCohortsDemo() {
  const [attendees, setAttendees] = useState([
    { id: 'a1', name: 'Alex Rivera', present: true },
    { id: 'a2', name: 'Sofia Lima', present: false },
  ])

  return (
    <Section title="Cohorts, Student Progress & Instructor Studio">
      <LiveCohorts
        timezoneLabel="UTC-3 (São Paulo)"
        sessions={[
          {
            id: 's1',
            title: 'Live Architecture Q&A',
            cohortName: 'Cohort 12',
            instructorName: 'Elena Vance',
            dateIso: '2026-12-20',
            timeLabel: '19:00 – 20:30',
            countdownLabel: 'Starts in 1h 20m',
            isLive: true,
          },
          {
            id: 's2',
            title: 'Tokens & Primitives Workshop',
            cohortName: 'Cohort 12',
            instructorName: 'Elena Vance',
            dateIso: '2026-12-12',
            timeLabel: '19:00 – 20:30',
            recordingAvailable: true,
            durationLabel: '1h 28m',
          },
        ]}
        attendees={attendees}
        onToggleAttendance={(id, present) =>
          setAttendees((prev) => prev.map((a) => (a.id === id ? { ...a, present } : a)))
        }
      />

      <StudentProgressDashboard
        className="mt-8"
        studentName="Alex Rivera"
        streakDays={12}
        continueLearning={{
          courseId: 'react-arch',
          courseTitle: 'Accessible React Design Systems',
          lessonTitle: 'Focus & Keyboard Navigation',
          progressPercent: 68,
          remainingLabel: '4 lessons left',
        }}
        metrics={[
          { id: 'm1', label: 'Weekly Study', value: '8.5h', change: '+15%', trend: 'up' },
          { id: 'm2', label: 'Lessons Done', value: 24, change: '+6', trend: 'up' },
          { id: 'm3', label: 'Avg. Grade', value: '94%', trend: 'up' },
          { id: 'm4', label: 'Certificates', value: 2, trend: 'neutral' },
        ]}
        weeklyStudyHours={[
          { label: 'Mon', value: 1.5 },
          { label: 'Tue', value: 2.0 },
          { label: 'Wed', value: 1.0 },
          { label: 'Thu', value: 2.5 },
          { label: 'Fri', value: 1.5 },
        ]}
        badges={[
          { id: 'b1', title: '7-Day Streak', earnedAt: 'Dec 15' },
          { id: 'b2', title: 'First 100% Quiz', earnedAt: 'Dec 12' },
        ]}
        gradebook={[
          {
            id: 'g1',
            subject: 'Accessible React Design Systems',
            scoreLabel: '94%',
            status: 'approved',
            progressPercent: 100,
          },
          {
            id: 'g2',
            subject: 'TypeScript Strict Architecture',
            scoreLabel: '88%',
            status: 'in_progress',
            progressPercent: 55,
          },
        ]}
      />

      <InstructorStudio
        className="mt-8"
        courseTitle="Accessible React Design Systems"
        revenueMetrics={[
          { id: 'r1', label: 'Monthly Revenue', value: '$12,480', change: '+18%', trend: 'up' },
          { id: 'r2', label: 'Active Students', value: 342, trend: 'up' },
          { id: 'r3', label: 'Completion Rate', value: '78%', trend: 'up' },
        ]}
        curriculum={[
          {
            id: 'd1',
            title: 'Module 1: Semantic Primitives',
            releaseRule: 'Immediate',
            attachmentsCount: 3,
            published: true,
          },
          {
            id: 'd2',
            title: 'Module 2: Automated A11y',
            releaseRule: 'Day 7 after enrollment',
            attachmentsCount: 2,
            published: false,
          },
        ]}
        students={[
          {
            id: 'st1',
            name: 'Alex Rivera',
            email: 'alex@example.com',
            progressPercent: 85,
            lastActiveLabel: '2h ago',
            status: 'active',
          },
          {
            id: 'st2',
            name: 'Jordan Lee',
            email: 'jordan@example.com',
            progressPercent: 18,
            lastActiveLabel: '9d ago',
            status: 'at_risk',
          },
        ]}
        retentionData={[
          { label: 'L1', value: 100 },
          { label: 'L2', value: 91 },
          { label: 'L3', value: 84 },
          { label: 'L4', value: 78 },
        ]}
      />
    </Section>
  )
}

export const DashboardsAndCohorts: Story = {
  render: () => <DashboardsAndCohortsDemo />,
}
