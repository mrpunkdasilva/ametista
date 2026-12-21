import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { AudioPlayer, formatAudioTime } from './audio-player'

describe('AudioPlayer', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('formats seconds cleanly into MM:SS and H:MM:SS', () => {
    expect(formatAudioTime(0)).toBe('00:00')
    expect(formatAudioTime(75)).toBe('01:15')
    expect(formatAudioTime(3661)).toBe('1:01:01')
    expect(formatAudioTime(-5)).toBe('00:00')
  })

  it('renders accessible transport controls, time readout, and passes axe-core', async () => {
    const { container } = render(
      <AudioPlayer
        src="/audio/briefing.mp3"
        title="Release Briefing"
        subtitle="Episode 12"
        initialDuration={185}
      />,
    )

    expect(screen.getByRole('region', { name: 'Release Briefing' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Play' })).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByRole('button', { name: 'Rewind 10 seconds' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Forward 10 seconds' })).toBeInTheDocument()
    expect(screen.getByRole('slider', { name: 'Seek audio position' })).toHaveAttribute(
      'aria-valuetext',
      '00:00 of 03:05',
    )
    expect(screen.getByLabelText('Playback time')).toHaveTextContent('00:00 / 03:05')

    await expectNoA11yViolations(container)
  })

  it('toggles play/pause, skips with non-drag buttons, cycles speed, and toggles mute', async () => {
    const user = userEvent.setup()
    const playSpy = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined)
    const pauseSpy = vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {})
    const onPlay = vi.fn()
    const onPause = vi.fn()

    render(
      <AudioPlayer
        src="/audio/sample.mp3"
        title="Design Systems Talk"
        initialDuration={120}
        onPlay={onPlay}
        onPause={onPause}
      />,
    )

    const playBtn = screen.getByRole('button', { name: 'Play' })
    await user.click(playBtn)

    expect(playSpy).toHaveBeenCalledTimes(1)
    expect(onPlay).toHaveBeenCalledTimes(1)
    const pauseBtn = screen.getByRole('button', { name: 'Pause' })
    expect(pauseBtn).toHaveAttribute('aria-pressed', 'true')

    await user.click(screen.getByRole('button', { name: 'Forward 10 seconds' }))
    expect(screen.getByLabelText('Playback time')).toHaveTextContent('00:10 / 02:00')

    await user.click(screen.getByRole('button', { name: 'Rewind 10 seconds' }))
    expect(screen.getByLabelText('Playback time')).toHaveTextContent('00:00 / 02:00')

    const speedBtn = screen.getByRole('button', { name: 'Playback speed 1x' })
    await user.click(speedBtn)
    expect(screen.getByRole('button', { name: 'Playback speed 1.25x' })).toBeInTheDocument()

    const muteBtn = screen.getByRole('button', { name: 'Mute audio' })
    await user.click(muteBtn)
    expect(screen.getByRole('button', { name: 'Unmute audio' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )

    await user.click(pauseBtn)
    expect(pauseSpy).toHaveBeenCalledTimes(1)
    expect(onPause).toHaveBeenCalledTimes(1)
  })

  it('announces playback error non-modally when media fails', async () => {
    const onError = vi.fn()
    const { container } = render(
      <AudioPlayer src="/audio/missing.mp3" title="Broken Track" onError={onError} />,
    )

    const audio = container.querySelector('audio')
    expect(audio).not.toBeNull()
    if (audio) {
      fireEvent.error(audio)
    }

    expect(onError).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('alert')).toHaveTextContent('Unable to load audio track.')
    expect(screen.getByRole('button', { name: 'Play' })).toBeDisabled()

    await expectNoA11yViolations(container)
  })
})
