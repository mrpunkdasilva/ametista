import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { SkipLink } from './skip-link'

describe('SkipLink', () => {
  it('renders a link pointing to #main-content by default and passes axe-core', async () => {
    const { container } = render(
      <div>
        <SkipLink />
        <main id="main-content">
          <h1>Dashboard</h1>
        </main>
      </div>,
    )

    const link = screen.getByRole('link', { name: 'Skip to main content' })
    expect(link).toHaveAttribute('href', '#main-content')

    await expectNoA11yViolations(container)
  })

  it('becomes the first focusable control and moves focus to the target landmark on activation', async () => {
    const user = userEvent.setup()

    render(
      <div>
        <SkipLink targetId="content-area">Jump to content</SkipLink>
        <nav aria-label="Header navigation">
          <a href="/home">Home</a>
        </nav>
        <main id="content-area">
          <h1>Main section</h1>
        </main>
      </div>,
    )

    await user.tab()
    const skipLink = screen.getByRole('link', { name: 'Jump to content' })
    expect(skipLink).toHaveFocus()

    await user.click(skipLink)
    const main = screen.getByRole('main')
    expect(main).toHaveFocus()
    expect(main).toHaveAttribute('tabindex', '-1')
  })

  it('supports custom href without mutating focus when focusTarget is false', async () => {
    const user = userEvent.setup()

    render(
      <div>
        <SkipLink href="#search-box" label="Skip to search" focusTarget={false} />
        <div id="search-box">Search area</div>
      </div>,
    )

    const skipLink = screen.getByRole('link', { name: 'Skip to search' })
    expect(skipLink).toHaveAttribute('href', '#search-box')

    await user.click(skipLink)
    expect(document.getElementById('search-box')).not.toHaveAttribute('tabindex')
  })
})
