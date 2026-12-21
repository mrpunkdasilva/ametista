import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { Link } from '../link/link'
import { HoverCard } from './hover-card'

describe('HoverCard', () => {
  it('opens on pointer hover and closes when pointer leaves', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()

    const { container } = render(
      <HoverCard
        openDelay={0}
        closeDelay={0}
        onOpenChange={onOpenChange}
        title="Opala Design System"
        description="Accessible UI components"
        trigger={<Link href="#opala">@opala/ametista</Link>}
      >
        <p>Built with WCAG 2.2 AA and multi-skin tokens.</p>
      </HoverCard>,
    )

    expect(
      screen.queryByText('Built with WCAG 2.2 AA and multi-skin tokens.'),
    ).not.toBeInTheDocument()
    await expectNoA11yViolations(container)

    const trigger = screen.getByRole('link', { name: '@opala/ametista' })
    await user.hover(trigger)

    expect(await screen.findByText('Built with WCAG 2.2 AA and multi-skin tokens.')).toBeVisible()
    expect(onOpenChange).toHaveBeenCalledWith(true)
    await expectNoA11yViolations(document.body)

    await user.unhover(trigger)
    expect(
      screen.queryByText('Built with WCAG 2.2 AA and multi-skin tokens.'),
    ).not.toBeInTheDocument()
  })

  it('opens on keyboard focus and dismisses with Escape', async () => {
    const user = userEvent.setup()

    render(
      <HoverCard
        openDelay={0}
        closeDelay={0}
        ariaLabel="Author preview"
        trigger={<Link href="#author">Ana Silva</Link>}
      >
        <p>Staff Accessibility Engineer</p>
      </HoverCard>,
    )

    await user.tab()
    const trigger = screen.getByRole('link', { name: 'Ana Silva' })
    expect(trigger).toHaveFocus()
    expect(await screen.findByRole('region', { name: 'Author preview' })).toBeVisible()

    await user.keyboard('{Escape}')
    expect(screen.queryByRole('region', { name: 'Author preview' })).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
  })

  it('supports controlled open state', async () => {
    const { rerender } = render(
      <HoverCard open title="Controlled Card" trigger={<Link href="#ctrl">Trigger</Link>}>
        <p>Always visible when open is true.</p>
      </HoverCard>,
    )

    expect(screen.getByText('Always visible when open is true.')).toBeInTheDocument()
    await expectNoA11yViolations(document.body)

    rerender(
      <HoverCard open={false} title="Controlled Card" trigger={<Link href="#ctrl">Trigger</Link>}>
        <p>Always visible when open is true.</p>
      </HoverCard>,
    )

    expect(screen.queryByText('Always visible when open is true.')).not.toBeInTheDocument()
  })
})
