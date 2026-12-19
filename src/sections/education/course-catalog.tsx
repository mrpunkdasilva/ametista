import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Globe,
  Lock,
  Play,
  Sparkles,
  Users,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Accordion, type AccordionItemData } from '../../components/accordion/accordion'
import { Avatar } from '../../components/avatar/avatar'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card } from '../../components/card/card'
import { Checkbox } from '../../components/checkbox/checkbox'
import { Combobox, type ComboboxOption } from '../../components/combobox/combobox'
import { Divider } from '../../components/divider/divider'
import { EmptyState } from '../../components/empty-state/empty-state'
import { Rating } from '../../components/rating/rating'
import { Select, type SelectOption } from '../../components/select/select'
import { cn } from '../../lib/cn'
import {
  Article,
  Aside,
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

export type CourseLevel = 'beginner' | 'intermediate' | 'advanced'
export type CourseDurationBucket = 'all' | 'short' | 'medium' | 'long'

export interface CourseCatalogItem {
  id: string
  title: string
  subtitle?: string
  category: string
  level: CourseLevel
  durationHours: number
  language: string
  hasCertificate: boolean
  instructorName: string
  rating: number
  reviewCount: number
  studentsCount?: number
  priceLabel: string
  originalPriceLabel?: string
  thumbnailSrc?: string
  tags?: readonly string[]
}

export interface CareerTrackSummary {
  id: string
  title: string
  description: string
  steps: readonly string[]
  totalHours: number
  coursesCount: number
}

export interface CourseCatalogProps {
  /** Course items displayed in the catalog. */
  courses: readonly CourseCatalogItem[]
  /** Optional career tracks displayed above or below the catalog. */
  careerTracks?: readonly CareerTrackSummary[]
  /** Accessible label for the catalog section. */
  ariaLabel?: string
  /** Callback invoked when the user selects a course. */
  onSelectCourse?: (courseId: string) => void
  /** Callback invoked when the user selects a career track. */
  onSelectTrack?: (trackId: string) => void
  className?: string
}

const LEVEL_LABELS: Record<CourseLevel, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
}

const LEVEL_TONES: Record<CourseLevel, 'success' | 'primary' | 'warning'> = {
  beginner: 'success',
  intermediate: 'primary',
  advanced: 'warning',
}

const DURATION_OPTIONS: SelectOption[] = [
  { label: 'Any duration', value: 'all' },
  { label: 'Short (< 5h)', value: 'short' },
  { label: 'Medium (5h – 20h)', value: 'medium' },
  { label: 'Comprehensive (> 20h)', value: 'long' },
]

const LEVEL_OPTIONS: SelectOption[] = [
  { label: 'All levels', value: 'all' },
  { label: 'Beginner', value: 'beginner' },
  { label: 'Intermediate', value: 'intermediate' },
  { label: 'Advanced', value: 'advanced' },
]

function matchesDurationBucket(hours: number, bucket: CourseDurationBucket): boolean {
  if (bucket === 'short') return hours < 5
  if (bucket === 'medium') return hours >= 5 && hours <= 20
  if (bucket === 'long') return hours > 20
  return true
}

/**
 * Searchable and filterable course catalog with career tracks, level/duration/certificate
 * filters, and course rating metadata.
 */
export function CourseCatalog({
  courses,
  careerTracks = [],
  ariaLabel = 'Course catalog',
  onSelectCourse,
  onSelectTrack,
  className,
}: CourseCatalogProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCourseId, setSelectedCourseId] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [selectedLevel, setSelectedLevel] = useState<string>('all')
  const [selectedDuration, setSelectedDuration] = useState<CourseDurationBucket>('all')
  const [selectedLanguage, setSelectedLanguage] = useState<string>('all')
  const [certificateOnly, setCertificateOnly] = useState(false)

  const categoryOptions = useMemo<SelectOption[]>(() => {
    const unique = Array.from(new Set(courses.map((course) => course.category))).sort()
    return [
      { label: 'All categories', value: 'all' },
      ...unique.map((c) => ({ label: c, value: c })),
    ]
  }, [courses])

  const languageOptions = useMemo<SelectOption[]>(() => {
    const unique = Array.from(new Set(courses.map((course) => course.language))).sort()
    return [
      { label: 'All languages', value: 'all' },
      ...unique.map((l) => ({ label: l, value: l })),
    ]
  }, [courses])

  const comboboxOptions = useMemo<ComboboxOption[]>(
    () =>
      courses.map((course) => ({
        value: course.id,
        label: course.title,
        description: `${course.instructorName} · ${course.category}`,
      })),
    [courses],
  )

  const filteredCourses = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase()
    return courses.filter((course) => {
      if (selectedCourseId && course.id !== selectedCourseId && !normalizedQuery) {
        return false
      }
      if (selectedCategory !== 'all' && course.category !== selectedCategory) return false
      if (selectedLevel !== 'all' && course.level !== selectedLevel) return false
      if (!matchesDurationBucket(course.durationHours, selectedDuration)) return false
      if (selectedLanguage !== 'all' && course.language !== selectedLanguage) return false
      if (certificateOnly && !course.hasCertificate) return false

      if (!normalizedQuery) return true
      const haystack = [
        course.title,
        course.subtitle ?? '',
        course.instructorName,
        course.category,
        ...(course.tags ?? []),
      ]
        .join(' ')
        .toLowerCase()
      return haystack.includes(normalizedQuery)
    })
  }, [
    courses,
    searchQuery,
    selectedCourseId,
    selectedCategory,
    selectedLevel,
    selectedDuration,
    selectedLanguage,
    certificateOnly,
  ])

  const hasActiveFilters =
    Boolean(searchQuery) ||
    Boolean(selectedCourseId) ||
    selectedCategory !== 'all' ||
    selectedLevel !== 'all' ||
    selectedDuration !== 'all' ||
    selectedLanguage !== 'all' ||
    certificateOnly

  const handleResetFilters = () => {
    setSearchQuery('')
    setSelectedCourseId('')
    setSelectedCategory('all')
    setSelectedLevel('all')
    setSelectedDuration('all')
    setSelectedLanguage('all')
    setCertificateOnly(false)
  }

  return (
    <Region aria-label={ariaLabel} className={cn('w-full', className)}>
      <Stack space={8}>
        {careerTracks.length > 0 ? (
          <Stack space={4}>
            <Inline align="center" wrap className="justify-between">
              <Stack space={1}>
                <Heading level={2} className="text-lg font-semibold text-am-foreground">
                  Career & Study Tracks
                </Heading>
                <Text variant="body-small" color="muted">
                  Structured sequences designed to take you from fundamentals to specialization.
                </Text>
              </Stack>
            </Inline>

            <Grid columns={{ mobile: 1, tablet: 2, desktop: 3 }} space={4}>
              {careerTracks.map((track) => (
                <Card key={track.id} className="h-full justify-between p-5">
                  <Stack space={3}>
                    <Inline align="center" className="justify-between">
                      <Badge tone="primary">
                        <Sparkles aria-hidden="true" className="size-3.5" />
                        Career Track
                      </Badge>
                      <Text variant="caption" color="muted">
                        {track.coursesCount} courses · {track.totalHours}h
                      </Text>
                    </Inline>
                    <Heading level={3} className="text-base font-semibold text-am-foreground">
                      {track.title}
                    </Heading>
                    <Text variant="body-small" color="muted">
                      {track.description}
                    </Text>
                    <Inline space={1.5} align="center" wrap>
                      {track.steps.map((step, index) => (
                        <Inline key={step} space={1.5} align="center">
                          <Badge tone="neutral" appearance="outline">
                            {step}
                          </Badge>
                          {index < track.steps.length - 1 ? (
                            <ArrowRight aria-hidden="true" className="size-3.5 text-am-muted" />
                          ) : null}
                        </Inline>
                      ))}
                    </Inline>
                  </Stack>

                  {onSelectTrack ? (
                    <Box className="pt-4">
                      <Button
                        variant="secondary"
                        size="sm"
                        fullWidth
                        onClick={() => onSelectTrack(track.id)}
                      >
                        Explore track
                      </Button>
                    </Box>
                  ) : null}
                </Card>
              ))}
            </Grid>
          </Stack>
        ) : null}

        <Card className="p-5">
          <Stack space={4}>
            <Grid columns={{ mobile: 1, tablet: 2, desktop: 4 }} space={4}>
              <Box className="md:col-span-2">
                <Combobox
                  label="Search courses"
                  placeholder="Search by course title, instructor, or topic..."
                  options={comboboxOptions}
                  value={selectedCourseId}
                  onValueChange={(value) => {
                    setSelectedCourseId(value)
                    const match = courses.find((c) => c.id === value)
                    if (match) setSearchQuery(match.title)
                  }}
                  query={searchQuery}
                  onQueryChange={(nextQuery) => {
                    setSearchQuery(nextQuery)
                    if (!nextQuery) setSelectedCourseId('')
                  }}
                  emptyMessage="No matching courses found."
                />
              </Box>

              <Select
                label="Category"
                options={categoryOptions}
                value={selectedCategory}
                onValueChange={(val) => setSelectedCategory(val ?? 'all')}
              />

              <Select
                label="Level"
                options={LEVEL_OPTIONS}
                value={selectedLevel}
                onValueChange={(val) => setSelectedLevel(val ?? 'all')}
              />
            </Grid>

            <Grid columns={{ mobile: 1, tablet: 3, desktop: 4 }} space={4} className="items-end">
              <Select
                label="Duration"
                options={DURATION_OPTIONS}
                value={selectedDuration}
                onValueChange={(val) => setSelectedDuration((val as CourseDurationBucket) ?? 'all')}
              />

              <Select
                label="Language"
                options={languageOptions}
                value={selectedLanguage}
                onValueChange={(val) => setSelectedLanguage(val ?? 'all')}
              />

              <Box className="pb-1">
                <Checkbox
                  label="Certificate included"
                  checked={certificateOnly}
                  onChange={(event) => setCertificateOnly(event.target.checked)}
                />
              </Box>

              <Inline align="center" space={3} className="justify-end">
                <Text variant="caption" color="muted">
                  {filteredCourses.length} {filteredCourses.length === 1 ? 'course' : 'courses'}
                </Text>
                {hasActiveFilters ? (
                  <Button variant="tertiary" size="sm" onClick={handleResetFilters}>
                    Clear filters
                  </Button>
                ) : null}
              </Inline>
            </Grid>
          </Stack>
        </Card>

        {filteredCourses.length === 0 ? (
          <EmptyState
            title="No courses match your filters"
            description="Try adjusting your search query, level, or duration filters."
            action={
              <Button variant="secondary" onClick={handleResetFilters}>
                Reset filters
              </Button>
            }
          />
        ) : (
          <Grid columns={{ mobile: 1, tablet: 2, desktop: 3 }} space={5}>
            {filteredCourses.map((course) => (
              <Article key={course.id} className="h-full">
                <Card className="h-full justify-between">
                  <Card.MediaFrame
                    topLeft={
                      <Badge tone={LEVEL_TONES[course.level]}>{LEVEL_LABELS[course.level]}</Badge>
                    }
                    topRight={
                      course.hasCertificate ? (
                        <Badge tone="primary" appearance="solid">
                          <Award aria-hidden="true" className="size-3.5" />
                          Certificate
                        </Badge>
                      ) : undefined
                    }
                    className="flex h-44 items-center justify-center bg-am-surface-muted"
                  >
                    {course.thumbnailSrc ? (
                      <Card.Media
                        src={course.thumbnailSrc}
                        alt={course.title}
                        aspectRatio="auto"
                        className="h-full w-full"
                      />
                    ) : (
                      <Stack space={2} align="center" justify="center" className="text-am-muted">
                        <BookOpen aria-hidden="true" className="size-10" />
                        <Text variant="caption" color="muted">
                          {course.category}
                        </Text>
                      </Stack>
                    )}
                  </Card.MediaFrame>

                  <Card.Content className="flex flex-1 flex-col justify-between gap-4 p-5">
                    <Stack space={2.5}>
                      <Inline align="center" wrap className="justify-between">
                        <Badge tone="neutral">{course.category}</Badge>
                        <Inline space={1.5} align="center" className="text-xs text-am-muted">
                          <Clock aria-hidden="true" className="size-3.5" />
                          <Span>{course.durationHours}h</Span>
                          <Span aria-hidden="true">·</Span>
                          <Globe aria-hidden="true" className="size-3.5" />
                          <Span>{course.language}</Span>
                        </Inline>
                      </Inline>

                      <Heading level={3} className="text-base font-semibold text-am-foreground">
                        {course.title}
                      </Heading>

                      {course.subtitle ? (
                        <Text variant="body-small" color="muted" className="line-clamp-2">
                          {course.subtitle}
                        </Text>
                      ) : null}

                      <Text variant="caption" color="muted">
                        Instructor: {course.instructorName}
                      </Text>

                      <Inline space={2} align="center">
                        <Rating
                          label={`Rating for ${course.title}: ${course.rating} out of 5`}
                          hideLabel
                          value={Math.round(course.rating)}
                          readOnly
                        />
                        <Text variant="caption" className="font-semibold text-am-foreground">
                          {course.rating.toFixed(1)}
                        </Text>
                        <Text variant="caption" color="muted">
                          ({course.reviewCount})
                        </Text>
                      </Inline>
                    </Stack>

                    <Box className="border-t border-am-border pt-4">
                      <Inline align="center" space={3} className="justify-between">
                        <Stack space={0}>
                          {course.originalPriceLabel ? (
                            <Span className="text-xs text-am-muted line-through">
                              {course.originalPriceLabel}
                            </Span>
                          ) : null}
                          <Span className="text-lg font-bold text-am-foreground">
                            {course.priceLabel}
                          </Span>
                        </Stack>

                        <Button
                          size="sm"
                          onClick={() => onSelectCourse?.(course.id)}
                          aria-label={`View syllabus for ${course.title}`}
                        >
                          View syllabus
                        </Button>
                      </Inline>
                    </Box>
                  </Card.Content>
                </Card>
              </Article>
            ))}
          </Grid>
        )}
      </Stack>
    </Region>
  )
}

export interface SyllabusLesson {
  id: string
  title: string
  durationLabel: string
  isFreePreview?: boolean
}

export interface SyllabusModule {
  id: string
  title: string
  description?: string
  durationLabel: string
  lessons: readonly SyllabusLesson[]
}

export interface SyllabusInstructor {
  name: string
  role: string
  bio: string
  avatarSrc?: string
  initials?: string
  coursesCount: number
  studentsCount: number
  rating: number
}

export interface CareerTrackStep {
  id: string
  title: string
  status: 'completed' | 'current' | 'upcoming'
}

export interface SyllabusLandingProps {
  title: string
  subtitle: string
  category: string
  level: CourseLevel
  durationHours: number
  language: string
  hasCertificate?: boolean
  rating: number
  reviewCount: number
  studentsCount: number
  priceLabel: string
  originalPriceLabel?: string
  perks?: readonly string[]
  instructor: SyllabusInstructor
  modules: readonly SyllabusModule[]
  careerTrackName?: string
  careerTrackSteps?: readonly CareerTrackStep[]
  onEnroll?: () => void
  onPreviewLesson?: (lessonId: string, moduleId: string) => void
  ariaLabel?: string
  className?: string
}

/**
 * Course detail and syllabus landing page featuring an expandable Accordion curriculum
 * with free preview lessons, instructor profile, ratings, and career track roadmap.
 */
export function SyllabusLanding({
  title,
  subtitle,
  category,
  level,
  durationHours,
  language,
  hasCertificate = true,
  rating,
  reviewCount,
  studentsCount,
  priceLabel,
  originalPriceLabel,
  perks = ['Lifetime access', 'Downloadable resources', 'Certificate of completion'],
  instructor,
  modules,
  careerTrackName,
  careerTrackSteps = [],
  onEnroll,
  onPreviewLesson,
  ariaLabel = 'Course syllabus',
  className,
}: SyllabusLandingProps) {
  const accordionItems: AccordionItemData[] = modules.map((mod, moduleIndex) => ({
    value: mod.id,
    title: (
      <Inline align="center" wrap className="w-full justify-between pr-2">
        <Stack space={0.5}>
          <Span className="font-semibold text-am-foreground">
            Module {moduleIndex + 1}: {mod.title}
          </Span>
          {mod.description ? (
            <Span className="text-xs font-normal text-am-muted">{mod.description}</Span>
          ) : null}
        </Stack>
        <Span className="text-xs font-normal text-am-muted">
          {mod.lessons.length} lessons · {mod.durationLabel}
        </Span>
      </Inline>
    ),
    content: (
      <List className="divide-y divide-am-border rounded-am-md border border-am-border bg-am-surface">
        {mod.lessons.map((lesson) => (
          <ListItem key={lesson.id} className="px-4 py-3">
            <Inline align="center" space={3} wrap className="justify-between">
              <Inline space={2.5} align="center">
                {lesson.isFreePreview ? (
                  <Play aria-hidden="true" className="size-4 text-am-primary" />
                ) : (
                  <Lock aria-hidden="true" className="size-4 text-am-muted" />
                )}
                <Span className="text-sm font-medium text-am-foreground">{lesson.title}</Span>
              </Inline>

              <Inline space={3} align="center">
                {lesson.isFreePreview ? (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => onPreviewLesson?.(lesson.id, mod.id)}
                  >
                    Free preview
                  </Button>
                ) : null}
                <Span className="text-xs text-am-muted">{lesson.durationLabel}</Span>
              </Inline>
            </Inline>
          </ListItem>
        ))}
      </List>
    ),
  }))

  return (
    <Region aria-label={ariaLabel} className={cn('w-full', className)}>
      <Stack space={8}>
        <Card className="p-6">
          <Stack space={4}>
            <Inline space={2} align="center" wrap>
              <Badge tone="neutral">{category}</Badge>
              <Badge tone={LEVEL_TONES[level]}>{LEVEL_LABELS[level]}</Badge>
              {hasCertificate ? (
                <Badge tone="primary">
                  <Award aria-hidden="true" className="size-3.5" />
                  Certificate included
                </Badge>
              ) : null}
            </Inline>

            <Heading level={2} className="text-2xl font-bold text-am-foreground">
              {title}
            </Heading>

            <Text color="muted">{subtitle}</Text>

            <Inline space={5} align="center" wrap className="text-sm text-am-muted">
              <Inline space={2} align="center">
                <Rating
                  label={`Course rating: ${rating} out of 5`}
                  hideLabel
                  value={Math.round(rating)}
                  readOnly
                />
                <Span className="font-semibold text-am-foreground">{rating.toFixed(1)}</Span>
                <Span>({reviewCount} reviews)</Span>
              </Inline>

              <Inline space={1.5} align="center">
                <Users aria-hidden="true" className="size-4" />
                <Span>{studentsCount.toLocaleString('en-US')} students</Span>
              </Inline>

              <Inline space={1.5} align="center">
                <Clock aria-hidden="true" className="size-4" />
                <Span>{durationHours}h total</Span>
              </Inline>

              <Inline space={1.5} align="center">
                <Globe aria-hidden="true" className="size-4" />
                <Span>{language}</Span>
              </Inline>
            </Inline>
          </Stack>
        </Card>

        <Grid columns={{ mobile: 1, tablet: 1, desktop: 3 }} space={6}>
          <Stack space={6} className="lg:col-span-2">
            <Stack space={3}>
              <Heading level={3} className="text-lg font-semibold text-am-foreground">
                Course Syllabus
              </Heading>
              <Accordion
                items={accordionItems}
                multiple
                defaultValue={modules[0] ? [modules[0].id] : []}
              />
            </Stack>

            {careerTrackSteps.length > 0 ? (
              <Card className="p-5">
                <Stack space={3}>
                  <Heading level={3} className="text-base font-semibold text-am-foreground">
                    {careerTrackName ?? 'Study Plan Roadmap'}
                  </Heading>
                  <Inline space={2} align="center" wrap>
                    {careerTrackSteps.map((step, index) => (
                      <Inline key={step.id} space={2} align="center">
                        <Badge
                          tone={
                            step.status === 'completed'
                              ? 'success'
                              : step.status === 'current'
                                ? 'primary'
                                : 'neutral'
                          }
                          appearance={step.status === 'current' ? 'solid' : 'soft'}
                        >
                          {step.title}
                        </Badge>
                        {index < careerTrackSteps.length - 1 ? (
                          <ArrowRight aria-hidden="true" className="size-3.5 text-am-muted" />
                        ) : null}
                      </Inline>
                    ))}
                  </Inline>
                </Stack>
              </Card>
            ) : null}
          </Stack>

          <Aside aria-label="Enrollment and instructor details">
            <Stack space={5}>
              <Card className="p-5">
                <Stack space={4}>
                  <Stack space={1}>
                    <Text variant="caption" color="muted">
                      Enrollment
                    </Text>
                    <Inline space={2} align="baseline">
                      <Span className="text-2xl font-bold text-am-foreground">{priceLabel}</Span>
                      {originalPriceLabel ? (
                        <Span className="text-sm text-am-muted line-through">
                          {originalPriceLabel}
                        </Span>
                      ) : null}
                    </Inline>
                  </Stack>

                  <Button fullWidth size="lg" onClick={onEnroll}>
                    Enroll now
                  </Button>

                  <Divider />

                  <List className="space-y-2">
                    {perks.map((perk) => (
                      <ListItem key={perk}>
                        <Inline space={2} align="center">
                          <CheckCircle2 aria-hidden="true" className="size-4 text-am-success" />
                          <Text variant="body-small">{perk}</Text>
                        </Inline>
                      </ListItem>
                    ))}
                  </List>
                </Stack>
              </Card>

              <Card className="p-5">
                <Stack space={3}>
                  <Heading level={3} className="text-base font-semibold text-am-foreground">
                    Instructor
                  </Heading>
                  <Inline space={3} align="center">
                    <Avatar
                      src={instructor.avatarSrc}
                      alt={instructor.name}
                      initials={instructor.initials}
                      size="md"
                    />
                    <Stack space={0}>
                      <Text className="font-semibold text-am-foreground">{instructor.name}</Text>
                      <Text variant="caption" color="muted">
                        {instructor.role}
                      </Text>
                    </Stack>
                  </Inline>
                  <Text variant="body-small" color="muted">
                    {instructor.bio}
                  </Text>
                  <Inline space={3} wrap className="text-xs text-am-muted">
                    <Span>{instructor.coursesCount} courses</Span>
                    <Span>·</Span>
                    <Span>{instructor.studentsCount.toLocaleString('en-US')} students</Span>
                    <Span>·</Span>
                    <Span>{instructor.rating.toFixed(1)} rating</Span>
                  </Inline>
                </Stack>
              </Card>
            </Stack>
          </Aside>
        </Grid>
      </Stack>
    </Region>
  )
}
