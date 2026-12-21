import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { Button } from '../button'
import {
  AnnouncerProvider,
  VisuallyHiddenAnnouncer,
  useAnnouncer,
} from './visually-hidden-announcer'

describe('VisuallyHiddenAnnouncer', () => {
  it('mounts persistent polite and assertive live regions and routes messages by politeness', async () => {
    const { container, rerender } = render(
      <VisuallyHiddenAnnouncer message="3 results loaded" politeness="polite" />,
    )

    const politeRegion = screen.getByRole('status')
    const assertiveRegion = screen.getByRole('alert')

    expect(politeRegion).toHaveAttribute('aria-live', 'polite')
    expect(politeRegion).toHaveAttribute('aria-atomic', 'true')
    expect(politeRegion).toHaveTextContent('3 results loaded')
    expect(assertiveRegion).toHaveTextContent('')

    await expectNoA11yViolations(container)

    rerender(<VisuallyHiddenAnnouncer message="Connection lost" politeness="assertive" />)
    expect(politeRegion).toHaveTextContent('')
    expect(assertiveRegion).toHaveTextContent('Connection lost')

    await expectNoA11yViolations(container)
  })

  it('re-announces identical messages when announcementKey changes and supports clearAfterMs', () => {
    vi.useFakeTimers()

    const { rerender } = render(
      <VisuallyHiddenAnnouncer message="Item saved" announcementKey={1} clearAfterMs={2000} />,
    )

    const politeRegion = screen.getByRole('status')
    expect(politeRegion).toHaveTextContent('Item saved')

    rerender(
      <VisuallyHiddenAnnouncer message="Item saved" announcementKey={2} clearAfterMs={2000} />,
    )

    act(() => {
      vi.advanceTimersByTime(5)
    })
    expect(politeRegion).toHaveTextContent('')

    act(() => {
      vi.advanceTimersByTime(35)
    })
    expect(politeRegion).toHaveTextContent('Item saved')

    act(() => {
      vi.advanceTimersByTime(2000)
    })
    expect(politeRegion).toHaveTextContent('')

    vi.useRealTimers()
  })

  it('supports imperative announce and clear via AnnouncerProvider and useAnnouncer', async () => {
    const user = userEvent.setup()

    function Demo() {
      const { announce, clear } = useAnnouncer()
      return (
        <div>
          <Button onClick={() => announce('Filters applied')}>Apply</Button>
          <Button onClick={() => announce('Payment failed', { politeness: 'assertive' })}>
            Fail
          </Button>
          <Button onClick={clear}>Clear</Button>
        </div>
      )
    }

    const { container } = render(
      <AnnouncerProvider>
        <Demo />
      </AnnouncerProvider>,
    )

    await user.click(screen.getByRole('button', { name: 'Apply' }))
    expect(screen.getByRole('status')).toHaveTextContent('Filters applied')

    await user.click(screen.getByRole('button', { name: 'Fail' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Payment failed')

    await user.click(screen.getByRole('button', { name: 'Clear' }))
    expect(screen.getByRole('status')).toHaveTextContent('')
    expect(screen.getByRole('alert')).toHaveTextContent('')

    await expectNoA11yViolations(container)
  })
})
