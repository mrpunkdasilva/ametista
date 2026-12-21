import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { CountdownTimer } from './countdown-timer'

describe('CountdownTimer', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('renders semantic time element with tabular units and passes axe-core', async () => {
    const { container } = render(
      <CountdownTimer durationSeconds={3665} label="Offer ends in" showDays={false} paused />,
    )

    expect(screen.getByText('Offer ends in')).toBeInTheDocument()
    const timeEl = container.querySelector('time')
    expect(timeEl).toHaveAttribute('datetime', 'PT1H1M5S')
    expect(timeEl).toHaveTextContent('01h:01m:05s')

    await expectNoA11yViolations(container)
  })

  it('announces milestones politely without spamming every second and fires onComplete', () => {
    vi.useFakeTimers()
    const onComplete = vi.fn()
    const onTick = vi.fn()

    render(
      <CountdownTimer
        durationSeconds={12}
        milestones={[10, 0]}
        onTick={onTick}
        onComplete={onComplete}
      />,
    )

    const liveRegion = screen.getByRole('status')
    expect(liveRegion).toHaveTextContent('')

    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(onTick).toHaveBeenLastCalledWith(11)
    expect(liveRegion).toHaveTextContent('')

    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(onTick).toHaveBeenLastCalledWith(10)
    expect(liveRegion).toHaveTextContent('10 seconds remaining.')

    act(() => {
      vi.advanceTimersByTime(10000)
    })
    expect(onComplete).toHaveBeenCalledTimes(1)
    expect(liveRegion).toHaveTextContent('Time expired')
  })

  it('supports pause, resume, and reset controls', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    const onPauseChange = vi.fn()

    const { container } = render(
      <CountdownTimer durationSeconds={90} showControls onPauseChange={onPauseChange} />,
    )

    const pauseBtn = screen.getByRole('button', { name: 'Pause timer' })
    await user.click(pauseBtn)

    expect(onPauseChange).toHaveBeenCalledWith(true)
    expect(screen.getByText('Paused')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Timer paused.')

    act(() => {
      vi.advanceTimersByTime(3000)
    })
    expect(container.querySelector('time')).toHaveTextContent('00h:01m:30s')

    const resumeBtn = screen.getByRole('button', { name: 'Resume timer' })
    await user.click(resumeBtn)
    expect(onPauseChange).toHaveBeenCalledWith(false)

    act(() => {
      vi.advanceTimersByTime(2000)
    })
    expect(container.querySelector('time')).toHaveTextContent('00h:01m:28s')

    await user.click(screen.getByRole('button', { name: 'Reset timer' }))
    expect(container.querySelector('time')).toHaveTextContent('00h:01m:30s')
  })

  it('displays non-color urgent indicator when below threshold', async () => {
    const { container, rerender } = render(
      <CountdownTimer durationSeconds={45} urgentThresholdSeconds={60} />,
    )

    expect(screen.getByText('Almost done')).toBeInTheDocument()

    rerender(<CountdownTimer durationSeconds={45} urgentThresholdSeconds={60} paused />)
    await expectNoA11yViolations(container)
  })
})
