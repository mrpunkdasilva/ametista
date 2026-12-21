import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { MarqueeTicker } from './marquee-ticker'

const tickerItems = [
  <span key="1">System uptime: 99.98%</span>,
  <span key="2">Latency P95: 142 ms</span>,
  <a key="3" href="#incidents">
    Zero active incidents
  </a>,
]

describe('MarqueeTicker', () => {
  it('renders accessible ticker with pause/play control and non-duplicated accessible items', async () => {
    const user = userEvent.setup()
    const onPausedChange = vi.fn()

    const { container } = render(
      <MarqueeTicker
        ariaLabel="Live service metrics"
        items={tickerItems}
        onPausedChange={onPausedChange}
      />,
    )

    const region = screen.getByRole('region', { name: 'Live service metrics' })
    expect(region).toHaveAttribute('data-paused', 'false')

    // Cloned visual track must be hidden from assistive tech and inert
    expect(screen.getAllByRole('link', { name: 'Zero active incidents' })).toHaveLength(1)
    expect(screen.getAllByRole('listitem')).toHaveLength(3)

    const toggleBtn = screen.getByRole('button', { name: 'Pause ticker' })
    expect(toggleBtn).toHaveAttribute('aria-pressed', 'false')

    await user.click(toggleBtn)
    expect(onPausedChange).toHaveBeenCalledWith(true)
    expect(region).toHaveAttribute('data-paused', 'true')
    expect(screen.getByRole('button', { name: 'Play ticker' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )

    await expectNoA11yViolations(container)
  })

  it('pauses when focus enters the ticker and resumes on blur', async () => {
    const user = userEvent.setup()

    render(
      <div>
        <MarqueeTicker ariaLabel="Interactive ticker" items={tickerItems} />
        <button type="button">Outside control</button>
      </div>,
    )

    const region = screen.getByRole('region', { name: 'Interactive ticker' })
    expect(region).toHaveAttribute('data-paused', 'false')

    const link = screen.getByRole('link', { name: 'Zero active incidents' })
    await user.tab() // focus pause button
    await user.tab() // focus link inside track
    expect(link).toHaveFocus()
    expect(region).toHaveAttribute('data-paused', 'true')

    await user.tab() // focus outside control
    expect(screen.getByRole('button', { name: 'Outside control' })).toHaveFocus()
    expect(region).toHaveAttribute('data-paused', 'false')
  })

  it('disables motion and renders static accessible list when prefers-reduced-motion is reduce', async () => {
    const matchMediaSpy = vi.spyOn(window, 'matchMedia').mockImplementation((query) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }))

    const { container } = render(
      <MarqueeTicker ariaLabel="Reduced motion ticker" items={tickerItems} />,
    )

    const region = screen.getByRole('region', { name: 'Reduced motion ticker' })
    expect(region).toHaveAttribute('data-reduced-motion', 'true')
    expect(region).toHaveAttribute('data-paused', 'true')
    expect(screen.queryByRole('button', { name: /ticker/i })).not.toBeInTheDocument()
    expect(screen.getAllByRole('listitem')).toHaveLength(3)

    await expectNoA11yViolations(container)
    matchMediaSpy.mockRestore()
  })
})
