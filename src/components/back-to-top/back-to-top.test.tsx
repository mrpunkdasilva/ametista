import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { BackToTop } from './back-to-top'

describe('BackToTop', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    Object.defineProperty(window, 'scrollY', { value: 0, writable: true, configurable: true })
  })

  it('stays hidden below threshold and becomes visible after scrolling past threshold', async () => {
    const { container } = render(<BackToTop threshold={200} />)

    expect(screen.queryByRole('button', { name: 'Back to top' })).not.toBeInTheDocument()

    Object.defineProperty(window, 'scrollY', { value: 250, writable: true, configurable: true })
    fireEvent.scroll(window)

    const button = screen.getByRole('button', { name: 'Back to top' })
    expect(button).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('scrolls smoothly to top when reduced motion is off and restores focus target', async () => {
    const user = userEvent.setup()
    const scrollToSpy = vi.fn()
    window.scrollTo = scrollToSpy
    const onBackToTop = vi.fn()

    render(
      <div>
        <main id="main-content">Top content</main>
        <BackToTop alwaysVisible focusTargetId="main-content" onBackToTop={onBackToTop} />
      </div>,
    )

    await user.click(screen.getByRole('button', { name: 'Back to top' }))

    expect(scrollToSpy).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' })
    expect(document.getElementById('main-content')).toHaveFocus()
    expect(onBackToTop).toHaveBeenCalledTimes(1)
  })

  it('uses auto scroll behavior when prefers-reduced-motion is active', async () => {
    const user = userEvent.setup()
    const scrollToSpy = vi.fn()
    window.scrollTo = scrollToSpy

    vi.spyOn(window, 'matchMedia').mockImplementation(
      (query: string) =>
        ({
          matches: query === '(prefers-reduced-motion: reduce)',
          media: query,
          onchange: null,
          addListener: vi.fn(),
          removeListener: vi.fn(),
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
          dispatchEvent: vi.fn(),
        }) as MediaQueryList,
    )

    render(<BackToTop alwaysVisible showLabel label="Return to top" />)

    const button = screen.getByRole('button', { name: 'Return to top' })
    expect(button).toHaveTextContent('Return to top')

    await user.click(button)
    expect(scrollToSpy).toHaveBeenCalledWith({ top: 0, behavior: 'auto' })
  })

  it('supports scrolling a custom container ref', async () => {
    const user = userEvent.setup()
    const scrollElement = document.createElement('div')
    scrollElement.scrollTop = 400
    scrollElement.scrollTo = vi.fn()

    render(<BackToTop threshold={100} targetRef={{ current: scrollElement }} />)

    const button = screen.getByRole('button', { name: 'Back to top' })
    await user.click(button)

    expect(scrollElement.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' })
  })
})
