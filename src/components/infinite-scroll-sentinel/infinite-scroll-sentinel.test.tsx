import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { InfiniteScrollSentinel } from './infinite-scroll-sentinel'

describe('InfiniteScrollSentinel', () => {
  const originalIntersectionObserver = globalThis.IntersectionObserver

  afterEach(() => {
    globalThis.IntersectionObserver = originalIntersectionObserver
    vi.restoreAllMocks()
  })

  it('triggers onLoadMore via manual fallback button and passes axe-core', async () => {
    const user = userEvent.setup()
    const onLoadMore = vi.fn()

    const { container } = render(
      <InfiniteScrollSentinel hasMore autoLoad={false} onLoadMore={onLoadMore} />,
    )

    const button = screen.getByRole('button', { name: 'Load more' })
    expect(button).toBeEnabled()
    await expectNoA11yViolations(container)

    await user.click(button)
    expect(onLoadMore).toHaveBeenCalledTimes(1)
  })

  it('observes intersection and triggers onLoadMore automatically when visible', () => {
    let observerCallback: IntersectionObserverCallback | undefined
    const observe = vi.fn()
    const disconnect = vi.fn()

    class MockIntersectionObserver {
      constructor(cb: IntersectionObserverCallback) {
        observerCallback = cb
      }
      observe = observe
      unobserve = vi.fn()
      disconnect = disconnect
      takeRecords = () => []
      root = null
      rootMargin = ''
      thresholds = []
    }

    globalThis.IntersectionObserver =
      MockIntersectionObserver as unknown as typeof IntersectionObserver

    const onLoadMore = vi.fn()
    const { unmount } = render(<InfiniteScrollSentinel hasMore onLoadMore={onLoadMore} />)

    expect(observe).toHaveBeenCalledTimes(1)

    act(() => {
      observerCallback?.(
        [{ isIntersecting: true } as IntersectionObserverEntry],
        {} as IntersectionObserver,
      )
    })

    expect(onLoadMore).toHaveBeenCalledTimes(1)

    unmount()
    expect(disconnect).toHaveBeenCalledTimes(1)
  })

  it('renders loading, error retry, and end-of-list states accessibly', async () => {
    const user = userEvent.setup()
    const onLoadMore = vi.fn()
    const onRetry = vi.fn()

    const { container, rerender } = render(
      <InfiniteScrollSentinel hasMore loading onLoadMore={onLoadMore} />,
    )

    const region = screen.getByRole('region', { name: 'Load more content' })
    expect(region).toHaveAttribute('aria-busy', 'true')
    expect(screen.getAllByText('Loading more items...').length).toBeGreaterThanOrEqual(1)
    expect(screen.queryByRole('button', { name: 'Load more' })).not.toBeInTheDocument()
    await expectNoA11yViolations(container)

    rerender(
      <InfiniteScrollSentinel
        hasMore
        error="Could not load page 3."
        onLoadMore={onLoadMore}
        onRetry={onRetry}
      />,
    )

    expect(screen.getByRole('alert')).toHaveTextContent('Could not load page 3.')
    await expectNoA11yViolations(container)

    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(onRetry).toHaveBeenCalledTimes(1)

    rerender(<InfiniteScrollSentinel hasMore={false} onLoadMore={onLoadMore} />)
    expect(screen.getByRole('status')).toHaveTextContent('All items loaded.')
    await expectNoA11yViolations(container)
  })
})
