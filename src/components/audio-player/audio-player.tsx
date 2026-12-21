import { cva, type VariantProps } from 'class-variance-authority'
import { useEffect, useId, useRef, useState } from 'react'
import { cn } from '../../lib/cn'
import { VisuallyHidden } from '../../primitives'
import { AlertCircleIcon, PauseIcon, PlayIcon, RotateCcwIcon, createAmetistaIcon } from '../icon'

const VolumeOnIcon = createAmetistaIcon('VolumeOnIcon', () => (
  <>
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
    <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
    <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
  </>
))

const VolumeMutedIcon = createAmetistaIcon('VolumeMutedIcon', () => (
  <>
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
    <line x1="22" x2="16" y1="9" y2="15" />
    <line x1="16" x2="22" y1="9" y2="15" />
  </>
))

const audioPlayerVariants = cva(
  'flex w-full flex-col gap-3 rounded-am-lg border border-am-border bg-am-surface text-am-foreground shadow-am-sm',
  {
    variants: {
      variant: {
        default: 'p-4 sm:p-5',
        compact: 'p-3',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
)

/** Formats seconds into `MM:SS` or `H:MM:SS` for tabular time readouts. */
export function formatAudioTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return '00:00'
  }
  const totalSeconds = Math.floor(seconds)
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const secs = totalSeconds % 60

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
  }

  return `${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

export interface AudioPlayerProps extends VariantProps<typeof audioPlayerVariants> {
  /** Audio source URL. */
  src: string
  /** Optional track title displayed above the controls. */
  title?: string
  /** Optional track artist or episode subtitle. */
  subtitle?: string
  /** Optional WebVTT captions/transcript track URL for accessibility. */
  captionsSrc?: string
  /** Language tag for the captions track (e.g. `'en'`, `'pt-BR'`). */
  captionsLang?: string
  /** Human-readable label for the captions track. */
  captionsLabel?: string
  /** Native audio preload hint. */
  preload?: 'none' | 'metadata' | 'auto'
  /** Whether playback loops when finished. */
  loop?: boolean
  /** Initial duration hint in seconds before metadata loads (prevents readout shifts). */
  initialDuration?: number
  /** Number of seconds to jump on rewind/forward button activation. */
  skipSeconds?: number
  /** Shows rewind and forward buttons as non-drag alternatives to scrubbing. */
  showSkipControls?: boolean
  /** Shows mute toggle and volume slider. */
  showVolumeControl?: boolean
  /** Shows playback speed cycle button. */
  showPlaybackRate?: boolean
  /** Playback rates cycled by the speed button. */
  playbackRates?: readonly number[]
  /** Accessible label for the player region landmark. */
  label?: string
  /** Error message shown if the audio source fails to load. */
  errorMessage?: string
  onPlay?: () => void
  onPause?: () => void
  onEnded?: () => void
  onTimeUpdate?: (currentTime: number, duration: number) => void
  onError?: () => void
  className?: string
}

const defaultPlaybackRates = [0.75, 1, 1.25, 1.5, 2] as const

/**
 * Accessible HTML5 audio player with keyboard transport controls, non-drag skip
 * alternatives (WCAG 2.5.7), tabular time readout, and live status announcements.
 */
export function AudioPlayer({
  src,
  title,
  subtitle,
  captionsSrc,
  captionsLang = 'en',
  captionsLabel = 'Captions',
  preload = 'metadata',
  loop = false,
  initialDuration = 0,
  skipSeconds = 10,
  showSkipControls = true,
  showVolumeControl = true,
  showPlaybackRate = true,
  playbackRates = defaultPlaybackRates,
  variant = 'default',
  label,
  errorMessage = 'Unable to load audio track.',
  onPlay,
  onPause,
  onEnded,
  onTimeUpdate,
  onError,
  className,
}: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null)
  const titleId = useId()

  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(initialDuration)
  const [volume, setVolume] = useState(1)
  const [isMuted, setIsMuted] = useState(false)
  const [playbackRate, setPlaybackRate] = useState(1)
  const [hasError, setHasError] = useState(false)
  const [announcement, setAnnouncement] = useState('')

  useEffect(() => {
    setIsPlaying(false)
    setCurrentTime(0)
    setDuration(initialDuration)
    setHasError(false)
    setAnnouncement('')
  }, [src, initialDuration])

  const safeDuration = Number.isFinite(duration) && duration > 0 ? duration : 0
  const clampedTime = Math.min(Math.max(currentTime, 0), safeDuration || currentTime)
  const effectiveVolume = isMuted ? 0 : volume

  const togglePlay = async () => {
    const audio = audioRef.current
    if (!audio || hasError) return

    if (isPlaying) {
      audio.pause()
      setIsPlaying(false)
      setAnnouncement('Paused')
      onPause?.()
      return
    }

    try {
      const playPromise = audio.play()
      if (playPromise && typeof playPromise.then === 'function') {
        await playPromise
      }
      setIsPlaying(true)
      setAnnouncement('Playing')
      onPlay?.()
    } catch {
      setHasError(true)
      setIsPlaying(false)
      onError?.()
    }
  }

  const seekTo = (nextTime: number) => {
    const audio = audioRef.current
    const maxTime = safeDuration > 0 ? safeDuration : Number.MAX_SAFE_INTEGER
    const target = Math.min(Math.max(nextTime, 0), maxTime)
    if (audio) {
      audio.currentTime = target
    }
    setCurrentTime(target)
    onTimeUpdate?.(target, safeDuration)
  }

  const handleSkip = (delta: number) => {
    seekTo(currentTime + delta)
    setAnnouncement(
      delta < 0
        ? `Rewound ${Math.abs(delta)} seconds to ${formatAudioTime(Math.max(0, currentTime + delta))}`
        : `Forwarded ${delta} seconds to ${formatAudioTime(currentTime + delta)}`,
    )
  }

  const toggleMute = () => {
    const audio = audioRef.current
    const nextMuted = !isMuted
    if (audio) {
      audio.muted = nextMuted
    }
    setIsMuted(nextMuted)
    setAnnouncement(nextMuted ? 'Muted' : 'Unmuted')
  }

  const handleVolumeChange = (nextVolume: number) => {
    const clamped = Math.min(1, Math.max(0, nextVolume))
    const audio = audioRef.current
    if (audio) {
      audio.volume = clamped
      audio.muted = clamped === 0
    }
    setVolume(clamped)
    setIsMuted(clamped === 0)
  }

  const cyclePlaybackRate = () => {
    const rates = playbackRates.length > 0 ? playbackRates : defaultPlaybackRates
    const currentIndex = rates.indexOf(playbackRate)
    const nextRate = rates[(currentIndex + 1) % rates.length] ?? 1
    const audio = audioRef.current
    if (audio) {
      audio.playbackRate = nextRate
    }
    setPlaybackRate(nextRate)
    setAnnouncement(`Playback speed ${nextRate}x`)
  }

  const formattedCurrent = formatAudioTime(clampedTime)
  const formattedDuration = formatAudioTime(safeDuration)
  const regionLabel = label ?? (title ? `Audio player: ${title}` : 'Audio player')

  return (
    <section
      aria-label={title ? undefined : regionLabel}
      aria-labelledby={title ? titleId : undefined}
      className={cn(audioPlayerVariants({ variant }), className)}
    >
      {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
      <audio
        ref={audioRef}
        src={src}
        preload={preload}
        loop={loop}
        onLoadedMetadata={(event) => {
          const media = event.currentTarget
          if (Number.isFinite(media.duration) && media.duration > 0) {
            setDuration(media.duration)
          }
          setHasError(false)
        }}
        onTimeUpdate={(event) => {
          const media = event.currentTarget
          setCurrentTime(media.currentTime)
          onTimeUpdate?.(media.currentTime, safeDuration)
        }}
        onPlay={() => {
          setIsPlaying(true)
        }}
        onPause={() => {
          setIsPlaying(false)
        }}
        onEnded={() => {
          setIsPlaying(false)
          setAnnouncement('Playback ended')
          onEnded?.()
        }}
        onError={() => {
          setHasError(true)
          setIsPlaying(false)
          onError?.()
        }}
      >
        {captionsSrc ? (
          <track kind="captions" src={captionsSrc} srcLang={captionsLang} label={captionsLabel} />
        ) : null}
      </audio>

      {title || subtitle ? (
        <div className="flex min-w-0 flex-col gap-0.5">
          {title ? (
            <p id={titleId} className="truncate text-sm font-semibold text-am-foreground">
              {title}
            </p>
          ) : null}
          {subtitle ? <p className="truncate text-xs text-am-muted">{subtitle}</p> : null}
        </div>
      ) : null}

      {hasError ? (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-am-md border border-am-danger bg-am-danger-surface px-3 py-2 text-xs font-medium text-am-danger"
        >
          <AlertCircleIcon aria-hidden="true" className="size-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
        <div className="flex items-center gap-1.5">
          {showSkipControls ? (
            <button
              type="button"
              disabled={hasError}
              aria-label={`Rewind ${skipSeconds} seconds`}
              onClick={() => handleSkip(-skipSeconds)}
              className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-am-md border border-am-border bg-am-surface text-am-foreground transition-colors hover:bg-am-surface-muted disabled:pointer-events-none disabled:opacity-50"
            >
              <RotateCcwIcon aria-hidden="true" className="size-4" />
            </button>
          ) : null}

          <button
            type="button"
            disabled={hasError}
            aria-label={isPlaying ? 'Pause' : 'Play'}
            aria-pressed={isPlaying}
            onClick={() => {
              void togglePlay()
            }}
            className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-am-full bg-am-primary text-am-primary-fg transition-colors hover:bg-am-primary-hover active:bg-am-primary-active disabled:pointer-events-none disabled:opacity-50"
          >
            {isPlaying ? (
              <PauseIcon aria-hidden="true" className="size-5" />
            ) : (
              <PlayIcon aria-hidden="true" className="size-5" />
            )}
          </button>

          {showSkipControls ? (
            <button
              type="button"
              disabled={hasError}
              aria-label={`Forward ${skipSeconds} seconds`}
              onClick={() => handleSkip(skipSeconds)}
              className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-am-md border border-am-border bg-am-surface text-am-foreground transition-colors hover:bg-am-surface-muted disabled:pointer-events-none disabled:opacity-50"
            >
              <RotateCcwIcon aria-hidden="true" className="size-4 -scale-x-100" />
            </button>
          ) : null}
        </div>

        <div className="flex min-w-44 flex-1 items-center gap-3">
          <input
            type="range"
            aria-label="Seek audio position"
            min={0}
            max={safeDuration}
            step={1}
            disabled={hasError || safeDuration === 0}
            value={clampedTime}
            aria-valuetext={`${formattedCurrent} of ${formattedDuration}`}
            onChange={(event) => seekTo(Number(event.target.value))}
            className="h-2 w-full cursor-pointer accent-am-primary disabled:cursor-not-allowed disabled:opacity-50"
          />

          <div
            aria-label="Playback time"
            className="shrink-0 font-am-mono text-xs text-am-muted tabular-nums"
          >
            <time dateTime={`PT${Math.floor(clampedTime)}S`}>{formattedCurrent}</time>
            <span aria-hidden="true"> / </span>
            <time dateTime={`PT${Math.floor(safeDuration)}S`}>{formattedDuration}</time>
          </div>
        </div>

        {showPlaybackRate || showVolumeControl ? (
          <div className="flex items-center gap-1.5">
            {showPlaybackRate ? (
              <button
                type="button"
                disabled={hasError}
                aria-label={`Playback speed ${playbackRate}x`}
                onClick={cyclePlaybackRate}
                className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-am-md border border-am-border bg-am-surface px-2.5 font-am-mono text-xs font-semibold text-am-foreground tabular-nums transition-colors hover:bg-am-surface-muted disabled:pointer-events-none disabled:opacity-50"
              >
                {playbackRate}x
              </button>
            ) : null}

            {showVolumeControl ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
                  aria-pressed={isMuted}
                  onClick={toggleMute}
                  className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-am-md border border-am-border bg-am-surface text-am-foreground transition-colors hover:bg-am-surface-muted"
                >
                  {isMuted ? (
                    <VolumeMutedIcon aria-hidden="true" className="size-4" />
                  ) : (
                    <VolumeOnIcon aria-hidden="true" className="size-4" />
                  )}
                </button>
                <input
                  type="range"
                  aria-label="Volume"
                  min={0}
                  max={1}
                  step={0.05}
                  value={effectiveVolume}
                  aria-valuetext={`${Math.round(effectiveVolume * 100)}%`}
                  onChange={(event) => handleVolumeChange(Number(event.target.value))}
                  className="h-2 w-20 cursor-pointer accent-am-primary"
                />
              </div>
            ) : null}
          </div>
        ) : null}
      </div>

      <VisuallyHidden role="status" aria-live="polite" aria-atomic="true">
        {announcement}
      </VisuallyHidden>
    </section>
  )
}
