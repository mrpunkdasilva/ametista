import {
  BookmarkPlus,
  CheckCircle2,
  ChevronRight,
  Download,
  FileText,
  Maximize2,
  MessageSquare,
  Minimize2,
  Pause,
  Play,
  Search,
  Subtitles,
  ThumbsUp,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Avatar } from '../../components/avatar/avatar'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card } from '../../components/card/card'
import { Checkbox } from '../../components/checkbox/checkbox'
import { Divider } from '../../components/divider/divider'
import { EmptyState } from '../../components/empty-state/empty-state'
import { Input } from '../../components/input/input'
import { Progress } from '../../components/progress/progress'
import { Select, type SelectOption } from '../../components/select/select'
import { Tabs, type TabItem } from '../../components/tabs/tabs'
import { Textarea } from '../../components/textarea/textarea'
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

export interface PlayerChapter {
  id: string
  title: string
  timestampSeconds: number
  timestampLabel: string
}

export interface TranscriptCue {
  id: string
  timestampSeconds: number
  timestampLabel: string
  text: string
}

export interface PlayerLesson {
  id: string
  title: string
  durationLabel: string
  completed: boolean
}

export interface PlayerModule {
  id: string
  title: string
  lessons: readonly PlayerLesson[]
}

export interface LessonMaterial {
  id: string
  title: string
  type: 'pdf' | 'repo' | 'slides'
  sizeOrHost: string
  href?: string
}

export interface LessonNote {
  id: string
  timestampSeconds: number
  timestampLabel: string
  content: string
}

export interface CoursePlayerLayoutProps {
  courseTitle: string
  activeLessonId: string
  activeLessonTitle: string
  durationSeconds: number
  durationLabel: string
  chapters?: readonly PlayerChapter[]
  transcript?: readonly TranscriptCue[]
  modules: readonly PlayerModule[]
  materials?: readonly LessonMaterial[]
  notes?: readonly LessonNote[]
  onSelectLesson?: (lessonId: string) => void
  onToggleLessonComplete?: (lessonId: string, completed: boolean) => void
  onNextLesson?: () => void
  onDownloadMaterial?: (materialId: string) => void
  onAddNote?: (note: { timestampSeconds: number; timestampLabel: string; content: string }) => void
  ariaLabel?: string
  className?: string
}

const SPEED_OPTIONS: SelectOption[] = [
  { label: '1x', value: '1' },
  { label: '1.25x', value: '1.25' },
  { label: '1.5x', value: '1.5' },
  { label: '1.75x', value: '1.75' },
  { label: '2x', value: '2' },
]

function formatSeconds(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds))
  const mins = Math.floor(safe / 60)
  const secs = safe % 60
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

/**
 * Accessible classroom and video player layout with chapters, playback speed,
 * captions toggle, searchable transcript, sidebar module tree with completion tracking,
 * downloadable materials, timestamped notes, and focus mode.
 */
export function CoursePlayerLayout({
  courseTitle,
  activeLessonId,
  activeLessonTitle,
  durationSeconds,
  durationLabel,
  chapters = [],
  transcript = [],
  modules,
  materials = [],
  notes = [],
  onSelectLesson,
  onToggleLessonComplete,
  onNextLesson,
  onDownloadMaterial,
  onAddNote,
  ariaLabel = 'Course classroom player',
  className,
}: CoursePlayerLayoutProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentSeconds, setCurrentSeconds] = useState(0)
  const [playbackSpeed, setPlaybackSpeed] = useState('1')
  const [captionsEnabled, setCaptionsEnabled] = useState(true)
  const [focusMode, setFocusMode] = useState(false)
  const [transcriptQuery, setTranscriptQuery] = useState('')
  const [noteDraft, setNoteDraft] = useState('')
  const [localNotes, setLocalNotes] = useState<readonly LessonNote[]>(notes)

  const totalLessons = modules.reduce((acc, mod) => acc + mod.lessons.length, 0)
  const completedLessons = modules.reduce(
    (acc, mod) => acc + mod.lessons.filter((lesson) => lesson.completed).length,
    0,
  )
  const progressPercent = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0

  const filteredTranscript = useMemo(() => {
    const q = transcriptQuery.trim().toLowerCase()
    if (!q) return transcript
    return transcript.filter(
      (cue) =>
        cue.text.toLowerCase().includes(q) || cue.timestampLabel.toLowerCase().includes(q),
    )
  }, [transcript, transcriptQuery])

  const activeCaption = useMemo(() => {
    if (transcript.length === 0) return 'Captions enabled for current lesson.'
    let match = transcript[0]
    for (const cue of transcript) {
      if (cue.timestampSeconds <= currentSeconds) {
        match = cue
      }
    }
    return match?.text ?? ''
  }, [transcript, currentSeconds])

  const handleSeek = (seconds: number) => {
    setCurrentSeconds(Math.min(durationSeconds, Math.max(0, seconds)))
  }

  const handleSaveNote = () => {
    const trimmed = noteDraft.trim()
    if (!trimmed) return
    const newNote: LessonNote = {
      id: `note-${Date.now()}`,
      timestampSeconds: currentSeconds,
      timestampLabel: formatSeconds(currentSeconds),
      content: trimmed,
    }
    setLocalNotes((prev) => [newNote, ...prev])
    onAddNote?.({
      timestampSeconds: newNote.timestampSeconds,
      timestampLabel: newNote.timestampLabel,
      content: newNote.content,
    })
    setNoteDraft('')
  }

  const resourceTabs: TabItem[] = [
    {
      value: 'materials',
      label: `Materials (${materials.length})`,
      content:
        materials.length === 0 ? (
          <EmptyState
            title="No supplementary materials"
            description="This lesson has no downloadable files attached."
          />
        ) : (
          <List className="divide-y divide-am-border rounded-am-md border border-am-border bg-am-surface">
            {materials.map((item) => (
              <ListItem key={item.id} className="px-4 py-3">
                <Inline align="center" space={3} wrap className="justify-between">
                  <Inline space={2.5} align="center">
                    <FileText aria-hidden="true" className="size-4 text-am-primary" />
                    <Stack space={0}>
                      <Text className="text-sm font-medium text-am-foreground">{item.title}</Text>
                      <Text variant="caption" color="muted">
                        {item.type.toUpperCase()} · {item.sizeOrHost}
                      </Text>
                    </Stack>
                  </Inline>
                  <Button
                    variant="secondary"
                    size="sm"
                    startIcon={<Download aria-hidden="true" className="size-4" />}
                    onClick={() => onDownloadMaterial?.(item.id)}
                  >
                    Download
                  </Button>
                </Inline>
              </ListItem>
            ))}
          </List>
        ),
    },
    {
      value: 'notes',
      label: `Notes (${localNotes.length})`,
      content: (
        <Stack space={4}>
          <Stack space={2}>
            <Textarea
              label={`Add note at ${formatSeconds(currentSeconds)}`}
              placeholder="Write a key takeaway or reminder for this timestamp..."
              value={noteDraft}
              onChange={(event) => setNoteDraft(event.target.value)}
            />
            <Inline className="justify-end">
              <Button
                size="sm"
                startIcon={<BookmarkPlus aria-hidden="true" className="size-4" />}
                onClick={handleSaveNote}
                disabled={!noteDraft.trim()}
              >
                Save note at {formatSeconds(currentSeconds)}
              </Button>
            </Inline>
          </Stack>

          {localNotes.length > 0 ? (
            <List className="space-y-2">
              {localNotes.map((note) => (
                <ListItem key={note.id}>
                  <Card className="p-3">
                    <Inline align="start" space={3} className="justify-between">
                      <Button
                        variant="tertiary"
                        size="sm"
                        onClick={() => handleSeek(note.timestampSeconds)}
                        aria-label={`Jump to ${note.timestampLabel}`}
                      >
                        {note.timestampLabel}
                      </Button>
                      <Text variant="body-small" className="flex-1">
                        {note.content}
                      </Text>
                    </Inline>
                  </Card>
                </ListItem>
              ))}
            </List>
          ) : (
            <Text variant="body-small" color="muted">
              No notes saved for this lesson yet.
            </Text>
          )}
        </Stack>
      ),
    },
    {
      value: 'transcript',
      label: 'Transcript',
      content: (
        <Stack space={3}>
          <Input
            label="Search transcript"
            placeholder="Search spoken keywords..."
            value={transcriptQuery}
            onChange={(event) => setTranscriptQuery(event.target.value)}
            prefix={<Search aria-hidden="true" className="size-4 text-am-muted" />}
          />
          {filteredTranscript.length === 0 ? (
            <Text variant="body-small" color="muted">
              No transcript cues match your search.
            </Text>
          ) : (
            <List className="max-h-60 space-y-1.5 overflow-y-auto">
              {filteredTranscript.map((cue) => (
                <ListItem key={cue.id}>
                  <Button
                    variant="tertiary"
                    size="sm"
                    fullWidth
                    onClick={() => handleSeek(cue.timestampSeconds)}
                    className="justify-start text-left font-normal"
                  >
                    <Span className="mr-2 font-mono text-xs text-am-primary">
                      {cue.timestampLabel}
                    </Span>
                    <Span className="text-sm text-am-foreground">{cue.text}</Span>
                  </Button>
                </ListItem>
              ))}
            </List>
          )}
        </Stack>
      ),
    },
  ]

  return (
    <Region aria-label={ariaLabel} className={cn('w-full', className)}>
      <Stack space={6}>
        <Inline align="center" space={3} wrap className="justify-between">
          <Stack space={0.5}>
            <Text variant="caption" color="muted">
              {courseTitle}
            </Text>
            <Heading level={2} className="text-xl font-bold text-am-foreground">
              {activeLessonTitle}
            </Heading>
          </Stack>

          <Inline space={2} align="center">
            <Button
              variant="secondary"
              size="sm"
              aria-pressed={focusMode}
              startIcon={
                focusMode ? (
                  <Minimize2 aria-hidden="true" className="size-4" />
                ) : (
                  <Maximize2 aria-hidden="true" className="size-4" />
                )
              }
              onClick={() => setFocusMode((prev) => !prev)}
            >
              {focusMode ? 'Exit focus mode' : 'Focus mode'}
            </Button>

            {onNextLesson ? (
              <Button
                size="sm"
                endIcon={<ChevronRight aria-hidden="true" className="size-4" />}
                onClick={onNextLesson}
              >
                Next lesson
              </Button>
            ) : null}
          </Inline>
        </Inline>

        <Grid columns={{ mobile: 1, tablet: 1, desktop: focusMode ? 1 : 3 }} space={6}>
          <Stack space={5} className={focusMode ? undefined : 'lg:col-span-2'}>
            <Card className="overflow-hidden border border-am-border bg-am-surface">
              <Box
                role="region"
                aria-label="Lesson video player"
                className="flex min-h-64 flex-col justify-between bg-am-surface-muted p-6"
              >
                <Inline align="center" className="justify-between">
                  <Badge tone="neutral">{playbackSpeed}x speed</Badge>
                  <Badge tone={isPlaying ? 'success' : 'neutral'}>
                    {isPlaying ? 'Playing' : 'Paused'}
                  </Badge>
                </Inline>

                <Stack space={3} align="center" className="py-6 text-center">
                  <Button
                    size="lg"
                    aria-pressed={isPlaying}
                    startIcon={
                      isPlaying ? (
                        <Pause aria-hidden="true" className="size-5" />
                      ) : (
                        <Play aria-hidden="true" className="size-5" />
                      )
                    }
                    onClick={() => setIsPlaying((prev) => !prev)}
                  >
                    {isPlaying ? 'Pause lesson' : 'Play lesson'}
                  </Button>

                  {captionsEnabled ? (
                    <Box className="max-w-lg rounded-am-md bg-am-surface/95 px-4 py-2 shadow-am-sm">
                      <Text variant="body-small" className="font-medium text-am-foreground">
                        {activeCaption}
                      </Text>
                    </Box>
                  ) : null}
                </Stack>

                <Stack space={3}>
                  <Progress
                    label="Lesson playback position"
                    value={currentSeconds}
                    max={durationSeconds || 100}
                  />

                  <Inline align="center" space={3} wrap className="justify-between">
                    <Text variant="caption" className="font-mono text-am-foreground">
                      {formatSeconds(currentSeconds)} / {durationLabel}
                    </Text>

                    <Inline space={2} align="center" wrap>
                      <Box className="w-28">
                        <Select
                          label="Playback speed"
                          options={SPEED_OPTIONS}
                          value={playbackSpeed}
                          onValueChange={(val) => setPlaybackSpeed(val ?? '1')}
                        />
                      </Box>

                      <Button
                        variant="secondary"
                        size="sm"
                        aria-pressed={captionsEnabled}
                        startIcon={<Subtitles aria-hidden="true" className="size-4" />}
                        onClick={() => setCaptionsEnabled((prev) => !prev)}
                      >
                        Captions
                      </Button>
                    </Inline>
                  </Inline>
                </Stack>
              </Box>

              {chapters.length > 0 ? (
                <Box className="border-t border-am-border p-4">
                  <Stack space={2}>
                    <Text variant="caption" className="font-semibold text-am-foreground">
                      Chapters
                    </Text>
                    <Inline space={2} wrap>
                      {chapters.map((chapter) => (
                        <Button
                          key={chapter.id}
                          variant="tertiary"
                          size="sm"
                          onClick={() => handleSeek(chapter.timestampSeconds)}
                        >
                          <Span className="font-mono text-xs text-am-primary">
                            {chapter.timestampLabel}
                          </Span>
                          <Span>{chapter.title}</Span>
                        </Button>
                      ))}
                    </Inline>
                  </Stack>
                </Box>
              ) : null}
            </Card>

            <Card className="p-5">
              <Tabs items={resourceTabs} label="Lesson resources and notes" />
            </Card>
          </Stack>

          {!focusMode ? (
            <Aside aria-label="Course curriculum modules">
              <Card className="p-5">
                <Stack space={4}>
                  <Stack space={2}>
                    <Inline align="center" className="justify-between">
                      <Heading level={3} className="text-base font-semibold text-am-foreground">
                        Course Content
                      </Heading>
                      <Text variant="caption" color="muted">
                        {completedLessons}/{totalLessons} done
                      </Text>
                    </Inline>
                    <Progress
                      label="Course completion progress"
                      value={progressPercent}
                      showValue
                    />
                  </Stack>

                  <Divider />

                  <Stack space={4}>
                    {modules.map((mod, modIndex) => (
                      <Stack key={mod.id} space={2}>
                        <Text variant="caption" className="font-semibold text-am-muted uppercase">
                          Module {modIndex + 1}: {mod.title}
                        </Text>
                        <List className="space-y-1.5">
                          {mod.lessons.map((lesson) => {
                            const isActive = lesson.id === activeLessonId
                            return (
                              <ListItem
                                key={lesson.id}
                                className={cn(
                                  'rounded-am-md border p-2.5 transition-colors',
                                  isActive
                                    ? 'border-am-primary bg-am-secondary/40'
                                    : 'border-am-border bg-am-surface',
                                )}
                              >
                                <Inline align="center" space={2} className="justify-between">
                                  <Box className="shrink-0">
                                    <Checkbox
                                      label={`Mark ${lesson.title} completed`}
                                      checked={lesson.completed}
                                      onChange={(event) =>
                                        onToggleLessonComplete?.(lesson.id, event.target.checked)
                                      }
                                      className="w-auto"
                                    />
                                  </Box>
                                  <Button
                                    variant="tertiary"
                                    size="sm"
                                    aria-current={isActive ? 'step' : undefined}
                                    onClick={() => onSelectLesson?.(lesson.id)}
                                    className="flex-1 justify-between text-left"
                                  >
                                    <Span className="truncate text-xs font-medium">
                                      {lesson.title}
                                    </Span>
                                    <Span className="ml-2 shrink-0 text-xs text-am-muted">
                                      {lesson.durationLabel}
                                    </Span>
                                  </Button>
                                </Inline>
                              </ListItem>
                            )
                          })}
                        </List>
                      </Stack>
                    ))}
                  </Stack>
                </Stack>
              </Card>
            </Aside>
          ) : null}
        </Grid>
      </Stack>
    </Region>
  )
}

export interface QnAReply {
  id: string
  authorName: string
  authorRole: 'instructor' | 'student'
  body: string
  createdAt: string
  isAccepted?: boolean
}

export interface QnAQuestion {
  id: string
  title: string
  body: string
  authorName: string
  authorInitials?: string
  timestampSeconds?: number
  timestampLabel?: string
  upvotes: number
  hasUpvoted?: boolean
  hasAcceptedAnswer?: boolean
  replies: readonly QnAReply[]
}

export interface LessonQnAProps {
  lessonTitle: string
  currentVideoSeconds?: number
  currentVideoLabel?: string
  questions: readonly QnAQuestion[]
  onAskQuestion?: (payload: {
    title: string
    body: string
    timestampSeconds?: number
    timestampLabel?: string
  }) => void
  onToggleUpvote?: (questionId: string) => void
  onSeekTimestamp?: (seconds: number) => void
  ariaLabel?: string
  className?: string
}

/**
 * Lesson-contextualized Q&A forum with minute-linked timestamps, Instructor and Accepted
 * Solution badges, helpfulness upvotes, and an unanswered filter.
 */
export function LessonQnA({
  lessonTitle,
  currentVideoSeconds = 0,
  currentVideoLabel = '00:00',
  questions,
  onAskQuestion,
  onToggleUpvote,
  onSeekTimestamp,
  ariaLabel = 'Lesson questions and answers',
  className,
}: LessonQnAProps) {
  const [filterUnanswered, setFilterUnanswered] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [titleDraft, setTitleDraft] = useState('')
  const [bodyDraft, setBodyDraft] = useState('')
  const [attachMinute, setAttachMinute] = useState(true)

  const filteredQuestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return questions.filter((item) => {
      if (filterUnanswered && item.replies.length > 0) return false
      if (!q) return true
      return (
        item.title.toLowerCase().includes(q) || item.body.toLowerCase().includes(q)
      )
    })
  }, [questions, filterUnanswered, searchQuery])

  const handleSubmit = () => {
    const title = titleDraft.trim()
    const body = bodyDraft.trim()
    if (!title || !body) return
    onAskQuestion?.({
      title,
      body,
      timestampSeconds: attachMinute ? currentVideoSeconds : undefined,
      timestampLabel: attachMinute ? currentVideoLabel : undefined,
    })
    setTitleDraft('')
    setBodyDraft('')
  }

  return (
    <Region aria-label={ariaLabel} className={cn('w-full', className)}>
      <Stack space={6}>
        <Inline align="center" space={3} wrap className="justify-between">
          <Stack space={0.5}>
            <Heading level={2} className="text-lg font-semibold text-am-foreground">
              Lesson Q&amp;A
            </Heading>
            <Text variant="body-small" color="muted">
              Discussions for {lessonTitle}
            </Text>
          </Stack>

          <Inline space={2} align="center">
            <Button
              variant={!filterUnanswered ? 'secondary' : 'tertiary'}
              size="sm"
              aria-pressed={!filterUnanswered}
              onClick={() => setFilterUnanswered(false)}
            >
              All ({questions.length})
            </Button>
            <Button
              variant={filterUnanswered ? 'secondary' : 'tertiary'}
              size="sm"
              aria-pressed={filterUnanswered}
              onClick={() => setFilterUnanswered(true)}
            >
              Unanswered ({questions.filter((q) => q.replies.length === 0).length})
            </Button>
          </Inline>
        </Inline>

        <Card className="p-5">
          <Stack space={3}>
            <Heading level={3} className="text-base font-semibold text-am-foreground">
              Ask a question
            </Heading>
            <Input
              label="Question summary"
              placeholder="Summarize your question in one line..."
              value={titleDraft}
              onChange={(event) => setTitleDraft(event.target.value)}
            />
            <Textarea
              label="Details"
              placeholder="Provide context, code snippets, or what you already tried..."
              value={bodyDraft}
              onChange={(event) => setBodyDraft(event.target.value)}
            />
            <Inline align="center" wrap className="justify-between">
              <Checkbox
                label={`Link to current video minute (${currentVideoLabel})`}
                checked={attachMinute}
                onChange={(event) => setAttachMinute(event.target.checked)}
                className="w-auto"
              />
              <Button
                size="sm"
                startIcon={<MessageSquare aria-hidden="true" className="size-4" />}
                onClick={handleSubmit}
                disabled={!titleDraft.trim() || !bodyDraft.trim()}
              >
                Post question
              </Button>
            </Inline>
          </Stack>
        </Card>

        <Input
          label="Filter questions"
          placeholder="Search lesson questions..."
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
          prefix={<Search aria-hidden="true" className="size-4 text-am-muted" />}
        />

        {filteredQuestions.length === 0 ? (
          <EmptyState
            title="No questions found"
            description="No questions match the current filter."
          />
        ) : (
          <List className="space-y-4">
            {filteredQuestions.map((question) => (
              <ListItem key={question.id}>
                <Article>
                  <Card className="p-5">
                    <Stack space={4}>
                      <Inline align="start" space={3} wrap className="justify-between">
                        <Inline space={3} align="center">
                          <Avatar
                            alt={question.authorName}
                            initials={question.authorInitials}
                            size="sm"
                          />
                          <Stack space={0}>
                            <Text className="text-sm font-semibold text-am-foreground">
                              {question.title}
                            </Text>
                            <Text variant="caption" color="muted">
                              Asked by {question.authorName}
                            </Text>
                          </Stack>
                        </Inline>

                        <Inline space={2} align="center">
                          {question.timestampLabel ? (
                            <Button
                              variant="tertiary"
                              size="sm"
                              onClick={() =>
                                question.timestampSeconds !== undefined &&
                                onSeekTimestamp?.(question.timestampSeconds)
                              }
                            >
                              At {question.timestampLabel}
                            </Button>
                          ) : null}

                          {question.hasAcceptedAnswer ? (
                            <Badge tone="success">
                              <CheckCircle2 aria-hidden="true" className="size-3.5" />
                              Accepted solution
                            </Badge>
                          ) : null}

                          <Button
                            variant={question.hasUpvoted ? 'secondary' : 'tertiary'}
                            size="sm"
                            aria-pressed={Boolean(question.hasUpvoted)}
                            aria-label={`Upvote question (${question.upvotes})`}
                            startIcon={<ThumbsUp aria-hidden="true" className="size-3.5" />}
                            onClick={() => onToggleUpvote?.(question.id)}
                          >
                            {question.upvotes}
                          </Button>
                        </Inline>
                      </Inline>

                      <Text variant="body-small">{question.body}</Text>

                      {question.replies.length > 0 ? (
                        <Stack space={2.5} className="border-t border-am-border pt-3">
                          {question.replies.map((reply) => (
                            <Box
                              key={reply.id}
                              className="rounded-am-md bg-am-surface-muted p-3"
                            >
                              <Stack space={1.5}>
                                <Inline align="center" wrap className="justify-between">
                                  <Inline space={2} align="center">
                                    <Text className="text-xs font-semibold text-am-foreground">
                                      {reply.authorName}
                                    </Text>
                                    {reply.authorRole === 'instructor' ? (
                                      <Badge tone="primary">Instructor</Badge>
                                    ) : null}
                                    {reply.isAccepted ? (
                                      <Badge tone="success">Accepted solution</Badge>
                                    ) : null}
                                  </Inline>
                                  <Text variant="caption" color="muted">
                                    {reply.createdAt}
                                  </Text>
                                </Inline>
                                <Text variant="body-small">{reply.body}</Text>
                              </Stack>
                            </Box>
                          ))}
                        </Stack>
                      ) : null}
                    </Stack>
                  </Card>
                </Article>
              </ListItem>
            ))}
          </List>
        )}
      </Stack>
    </Region>
  )
}
