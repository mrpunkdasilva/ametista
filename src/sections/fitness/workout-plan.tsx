import { useEffect, useState } from 'react'
import { Alert } from '../../components/alert/alert'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card } from '../../components/card/card'
import { Checkbox } from '../../components/checkbox/checkbox'
import {
  BookOpenIcon,
  CheckCircleIcon,
  DumbbellIcon,
  Icon,
  PauseIcon,
  PlayIcon,
  RotateCcwIcon,
  TimerIcon,
  VideoIcon,
} from '../../components/icon'
import { Input } from '../../components/input/input'
import { Progress } from '../../components/progress/progress'
import { Tabs, type TabItem } from '../../components/tabs/tabs'
import { cn } from '../../lib/cn'
import { Article, Box, Grid, Heading, Inline, Region, Span, Stack, Text } from '../../primitives'

export type WorkoutSplitId = 'A' | 'B' | 'C'

export interface WorkoutExercise {
  id: string
  name: string
  muscleGroup: string
  sets: number
  reps: string
  loggedWeightKg: number
  restSeconds: number
  executionGuide: string
  videoUrl?: string
}

export interface WorkoutSplit {
  id: WorkoutSplitId
  title: string
  focus: string
  estimatedMinutes: number
  coachName: string
  exercises: readonly WorkoutExercise[]
}

export interface RestTimerProps {
  initialSeconds?: number
  presets?: readonly number[]
  autoStart?: boolean
  exerciseLabel?: string
  onComplete?: () => void
  className?: string
}

export interface WorkoutPlanSheetProps {
  splits: readonly WorkoutSplit[]
  defaultSplitId?: WorkoutSplitId
  weightUnit?: 'kg' | 'lbs'
  onSetToggle?: (exerciseId: string, setIndex: number, completed: boolean) => void
  onWeightChange?: (exerciseId: string, weight: number) => void
  title?: string
  description?: string
  className?: string
}

function formatSecondsToClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds))
  const minutes = Math.floor(safe / 60)
  const seconds = safe % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

/**
 * Integrated countdown rest timer with preset durations, play/pause/reset controls,
 * and visual progress indicator for between-set recovery.
 */
export function RestTimer({
  initialSeconds = 60,
  presets = [30, 60, 90, 120],
  autoStart = false,
  exerciseLabel,
  onComplete,
  className,
}: RestTimerProps) {
  const [duration, setDuration] = useState(initialSeconds)
  const [remaining, setRemaining] = useState(initialSeconds)
  const [running, setRunning] = useState(autoStart)
  const [completed, setCompleted] = useState(false)

  useEffect(() => {
    setDuration(initialSeconds)
    setRemaining(initialSeconds)
    setRunning(autoStart)
    setCompleted(false)
  }, [initialSeconds, autoStart, exerciseLabel])

  useEffect(() => {
    if (!running) return

    const timer = window.setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer)
          setRunning(false)
          setCompleted(true)
          onComplete?.()
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => window.clearInterval(timer)
  }, [running, onComplete])

  const handleSelectPreset = (seconds: number) => {
    setDuration(seconds)
    setRemaining(seconds)
    setRunning(false)
    setCompleted(false)
  }

  const handleReset = () => {
    setRemaining(duration)
    setRunning(false)
    setCompleted(false)
  }

  const elapsed = Math.max(0, duration - remaining)

  return (
    <Region aria-label="Rest timer" className={cn('w-full', className)}>
      <Card as="div" variant="outlined" className="p-4">
        <Stack space={3}>
          <Stack direction="row" align="center" justify="between" space={2} wrap>
            <Inline align="center" space={2}>
              <Icon icon={TimerIcon} size="md" tone="primary" />
              <Stack space={0}>
                <Heading level={3} variant="body-small" className="font-semibold">
                  Rest Timer
                </Heading>
                {exerciseLabel ? (
                  <Text variant="caption" color="muted">
                    Recovery for {exerciseLabel}
                  </Text>
                ) : null}
              </Stack>
            </Inline>

            <Badge tone={completed ? 'success' : running ? 'primary' : 'neutral'}>
              {completed ? 'Rest complete' : running ? 'Running' : 'Ready'}
            </Badge>
          </Stack>

          <Box padding={3} background="muted" radius="md">
            <Stack direction="row" align="center" justify="between" space={3} wrap>
              <Text className="text-2xl font-bold tabular-nums" aria-live="polite">
                {formatSecondsToClock(remaining)}
              </Text>
              <Inline space={1.5} verticalSpace={1.5} wrap>
                {presets.map((preset) => (
                  <Button
                    key={preset}
                    type="button"
                    size="sm"
                    variant={duration === preset ? 'primary' : 'tertiary'}
                    aria-pressed={duration === preset}
                    onClick={() => handleSelectPreset(preset)}
                  >
                    {preset}s
                  </Button>
                ))}
              </Inline>
            </Stack>
          </Box>

          <Progress value={elapsed} max={duration} label="Rest timer progress" showValue={false} />

          <Inline space={2} wrap>
            <Button
              type="button"
              size="sm"
              variant="primary"
              startIcon={<Icon icon={running ? PauseIcon : PlayIcon} size="sm" />}
              onClick={() => {
                if (remaining === 0) {
                  setRemaining(duration)
                  setCompleted(false)
                }
                setRunning((prev) => !prev)
              }}
            >
              {running ? 'Pause' : remaining === 0 ? 'Restart' : 'Start'}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="tertiary"
              startIcon={<Icon icon={RotateCcwIcon} size="sm" />}
              onClick={handleReset}
            >
              Reset
            </Button>
          </Inline>
        </Stack>
      </Card>
    </Region>
  )
}

/**
 * Interactive A/B/C workout split sheet with logged weights, execution guides,
 * per-set completion checkboxes, and a synchronized rest timer.
 */
export function WorkoutPlanSheet({
  splits,
  defaultSplitId,
  weightUnit = 'kg',
  onSetToggle,
  onWeightChange,
  title = 'Interactive Workout Plan',
  description = 'Track completed sets, log working weights, review execution cues, and launch your rest timer.',
  className,
}: WorkoutPlanSheetProps) {
  const initialSplit = defaultSplitId ?? splits[0]?.id ?? 'A'
  const [activeSplitId, setActiveSplitId] = useState<string>(initialSplit)
  const [completedSets, setCompletedSets] = useState<Record<string, boolean[]>>(() => {
    const initial: Record<string, boolean[]> = {}
    for (const split of splits) {
      for (const exercise of split.exercises) {
        initial[exercise.id] = Array.from({ length: exercise.sets }, () => false)
      }
    }
    return initial
  })
  const [weights, setWeights] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {}
    for (const split of splits) {
      for (const exercise of split.exercises) {
        initial[exercise.id] = String(exercise.loggedWeightKg)
      }
    }
    return initial
  })
  const [openGuides, setOpenGuides] = useState<Record<string, boolean>>({})
  const [timerConfig, setTimerConfig] = useState<{
    seconds: number
    autoStart: boolean
    exerciseLabel?: string
    triggerKey: number
  }>({
    seconds: 60,
    autoStart: false,
    triggerKey: 0,
  })

  const handleToggleSet = (exercise: WorkoutExercise, setIndex: number, checked: boolean) => {
    setCompletedSets((prev) => {
      const current = prev[exercise.id] ?? Array.from({ length: exercise.sets }, () => false)
      const next = [...current]
      next[setIndex] = checked
      return { ...prev, [exercise.id]: next }
    })
    onSetToggle?.(exercise.id, setIndex, checked)
  }

  const handleWeightInput = (exerciseId: string, rawValue: string) => {
    setWeights((prev) => ({ ...prev, [exerciseId]: rawValue }))
    const numeric = Number(rawValue)
    if (!Number.isNaN(numeric) && numeric >= 0) {
      onWeightChange?.(exerciseId, numeric)
    }
  }

  const handleStartRest = (exercise: WorkoutExercise) => {
    setTimerConfig((prev) => ({
      seconds: exercise.restSeconds,
      autoStart: true,
      exerciseLabel: exercise.name,
      triggerKey: prev.triggerKey + 1,
    }))
  }

  const tabItems: TabItem[] = splits.map((split) => {
    const totalSets = split.exercises.reduce((sum, ex) => sum + ex.sets, 0)
    const doneSets = split.exercises.reduce(
      (sum, ex) => sum + (completedSets[ex.id]?.filter(Boolean).length ?? 0),
      0,
    )

    return {
      value: split.id,
      label: `Workout ${split.id}`,
      content: (
        <Stack space={4}>
          <Card variant="outlined" className="p-4">
            <Stack space={3}>
              <Stack
                direction={{ mobile: 'column', tablet: 'row' }}
                align="start"
                justify="between"
                space={3}
              >
                <Stack space={1}>
                  <Heading level={3} variant="title-3">
                    {split.title}
                  </Heading>
                  <Text variant="body-small" color="muted">
                    {split.focus} • ~{split.estimatedMinutes} min • Coach {split.coachName}
                  </Text>
                </Stack>
                <Badge tone={doneSets === totalSets && totalSets > 0 ? 'success' : 'primary'}>
                  {doneSets}/{totalSets} sets completed
                </Badge>
              </Stack>

              <Progress
                value={doneSets}
                max={Math.max(1, totalSets)}
                label={`Workout ${split.id} progress`}
                showValue
              />
            </Stack>
          </Card>

          {doneSets === totalSets && totalSets > 0 ? (
            <Alert title={`Workout ${split.id} complete`} tone="success">
              Great job! Every set in this split has been checked off.
            </Alert>
          ) : null}

          <Stack space={3}>
            {split.exercises.map((exercise) => {
              const setStates =
                completedSets[exercise.id] ?? Array.from({ length: exercise.sets }, () => false)
              const completedCount = setStates.filter(Boolean).length
              const isGuideOpen = Boolean(openGuides[exercise.id])

              return (
                <Article key={exercise.id} aria-label={exercise.name}>
                  <Card as="div" variant="elevated" className="p-4">
                    <Stack space={3}>
                      <Stack direction="row" align="center" justify="between" space={3} wrap>
                        <Inline align="center" space={2}>
                          <Icon icon={DumbbellIcon} size="md" tone="primary" />
                          <Stack space={1}>
                            <Heading level={4} variant="body" className="font-semibold">
                              {exercise.name}
                            </Heading>
                            <Inline align="center" space={2} wrap>
                              <Badge tone="neutral">{exercise.muscleGroup}</Badge>
                              <Text variant="caption" color="muted">
                                {exercise.sets} sets × {exercise.reps} reps • {exercise.restSeconds}
                                s rest
                              </Text>
                            </Inline>
                          </Stack>
                        </Inline>

                        <Badge tone={completedCount === exercise.sets ? 'success' : 'neutral'}>
                          {completedCount === exercise.sets ? (
                            <Inline align="center" space={1}>
                              <Icon icon={CheckCircleIcon} size="xs" tone="success" />
                              <Span>Done</Span>
                            </Inline>
                          ) : (
                            `${completedCount}/${exercise.sets} sets`
                          )}
                        </Badge>
                      </Stack>

                      <Grid columns={{ mobile: 1, tablet: 2 }} space={3}>
                        <Input
                          label={`Logged weight (${weightUnit})`}
                          type="number"
                          min={0}
                          step={0.5}
                          value={weights[exercise.id] ?? ''}
                          onChange={(e) => handleWeightInput(exercise.id, e.target.value)}
                        />

                        <Inline align="end" space={2} verticalSpace={2} wrap>
                          <Button
                            type="button"
                            size="sm"
                            variant="secondary"
                            startIcon={<Icon icon={TimerIcon} size="sm" />}
                            onClick={() => handleStartRest(exercise)}
                          >
                            Start {exercise.restSeconds}s rest
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="tertiary"
                            aria-expanded={isGuideOpen}
                            startIcon={<Icon icon={BookOpenIcon} size="sm" />}
                            onClick={() =>
                              setOpenGuides((prev) => ({
                                ...prev,
                                [exercise.id]: !prev[exercise.id],
                              }))
                            }
                          >
                            {isGuideOpen ? 'Hide guide' : 'Execution guide'}
                          </Button>
                        </Inline>
                      </Grid>

                      {isGuideOpen ? (
                        <Box padding={3} background="muted" radius="md">
                          <Stack space={2}>
                            <Inline align="center" space={1.5}>
                              <Icon icon={VideoIcon} size="sm" tone="primary" />
                              <Text variant="caption" className="font-semibold">
                                Form & Execution Cues
                              </Text>
                            </Inline>
                            <Text variant="body-small">{exercise.executionGuide}</Text>
                            {exercise.videoUrl ? (
                              <Text variant="caption" color="muted">
                                Demo reference: {exercise.videoUrl}
                              </Text>
                            ) : null}
                          </Stack>
                        </Box>
                      ) : null}

                      <Inline
                        space={3}
                        verticalSpace={2}
                        wrap
                        aria-label={`Sets for ${exercise.name}`}
                      >
                        {setStates.map((checked, idx) => (
                          <Box key={`${exercise.id}-set-${idx + 1}`}>
                            <Checkbox
                              label={`Set ${idx + 1}`}
                              checked={checked}
                              onChange={(e) => handleToggleSet(exercise, idx, e.target.checked)}
                            />
                          </Box>
                        ))}
                      </Inline>
                    </Stack>
                  </Card>
                </Article>
              )
            })}
          </Stack>
        </Stack>
      ),
    }
  })

  return (
    <Region aria-label={title} className={cn('w-full', className)}>
      <Stack space={6}>
        <Stack space={1}>
          <Heading level={2} variant="title-2">
            {title}
          </Heading>
          <Text variant="body-small" color="muted">
            {description}
          </Text>
        </Stack>

        <Grid columns={{ mobile: 1, desktop: 3 }} space={6}>
          <Box className="lg:col-span-2">
            <Tabs
              label="Workout splits"
              items={tabItems}
              value={activeSplitId}
              onValueChange={setActiveSplitId}
            />
          </Box>

          <Box>
            <RestTimer
              key={timerConfig.triggerKey}
              initialSeconds={timerConfig.seconds}
              autoStart={timerConfig.autoStart}
              exerciseLabel={timerConfig.exerciseLabel}
            />
          </Box>
        </Grid>
      </Stack>
    </Region>
  )
}
