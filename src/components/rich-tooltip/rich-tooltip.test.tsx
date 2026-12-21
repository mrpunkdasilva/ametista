import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { Button } from '../button/button'
import { RichTooltip } from './rich-tooltip'

describe('RichTooltip', () => {
  it('opens on click, exposes title and rich content, and passes axe-core', async () => {
    const user = userEvent.setup()

    render(
      <RichTooltip
        triggerLabel="Billing details"
        title="Usage-based billing"
        description="Calculated monthly from verified requests."
        footer={<a href="#pricing">Compare plans</a>}
      >
        <p>Unused credits roll over for 30 days.</p>
      </RichTooltip>,
    )

    const trigger = screen.getByRole('button', { name: 'Billing details' })
    expect(trigger).toHaveAttribute('aria-expanded', 'false')

    await user.click(trigger)

    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('Usage-based billing')).toBeInTheDocument()
    expect(screen.getByText('Calculated monthly from verified requests.')).toBeInTheDocument()
    expect(screen.getByText('Unused credits roll over for 30 days.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Compare plans' })).toBeInTheDocument()

    await expectNoA11yViolations(document.body)
  })

  it('closes via Escape and restores focus to a custom trigger', async () => {
    const user = userEvent.setup()

    render(
      <RichTooltip trigger={<Button variant="secondary">Inspect quota</Button>} title="API quota">
        <p>10,000 requests remaining today.</p>
      </RichTooltip>,
    )

    const trigger = screen.getByRole('button', { name: 'Inspect quota' })
    await user.click(trigger)
    expect(screen.getByText('API quota')).toBeInTheDocument()

    await user.keyboard('{Escape}')
    expect(screen.queryByText('API quota')).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
  })

  it('closes when the dismiss button is clicked', async () => {
    const user = userEvent.setup()

    render(
      <RichTooltip triggerLabel="Help" title="Shortcuts" closeLabel="Close tip">
        <p>Press Ctrl+K to open commands.</p>
      </RichTooltip>,
    )

    await user.click(screen.getByRole('button', { name: 'Help' }))
    expect(screen.getByText('Shortcuts')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Close tip' }))
    expect(screen.queryByText('Shortcuts')).not.toBeInTheDocument()
  })
})
