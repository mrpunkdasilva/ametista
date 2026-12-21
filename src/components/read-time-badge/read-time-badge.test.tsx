import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { ReadTimeBadge, estimateReadTime } from './read-time-badge'

describe('ReadTimeBadge', () => {
  it('calculates reading time from word count and text and passes axe-core checks', async () => {
    const longText = Array.from({ length: 600 }, () => 'word').join(' ')

    const { container } = render(
      <div className="flex gap-2">
        <ReadTimeBadge text={longText} />
        <ReadTimeBadge wordCount={80} />
      </div>,
    )

    expect(screen.getByText('3 min read')).toBeInTheDocument()
    expect(screen.getByText('< 1 min read')).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('supports processing mode, sub-minute seconds, and accessible custom ariaLabel', async () => {
    const { container } = render(
      <ReadTimeBadge
        mode="processing"
        seconds={35}
        tone="primary"
        ariaLabel="Estimated processing time: 35 seconds"
      />,
    )

    expect(screen.getByText('Estimated processing time: 35 seconds')).toBeInTheDocument()
    expect(screen.getByText('~35s processing')).toHaveAttribute('aria-hidden', 'true')

    await expectNoA11yViolations(container)
  })

  it('estimates durations accurately via estimateReadTime helper', () => {
    expect(estimateReadTime({ minutes: 7 })).toEqual({ seconds: 420, minutes: 7 })
    expect(estimateReadTime({ wordCount: 400, wordsPerMinute: 200 })).toEqual({
      seconds: 120,
      minutes: 2,
    })
    expect(estimateReadTime({ text: '' })).toEqual({ seconds: 0, minutes: 0 })
  })
})
