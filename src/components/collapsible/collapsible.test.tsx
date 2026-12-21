import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { Collapsible } from './collapsible'

describe('Collapsible', () => {
  it('toggles panel visibility with click and keyboard and passes axe-core', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()

    const { container } = render(
      <Collapsible
        title="Model configuration"
        description="Optional system instructions"
        onOpenChange={onOpenChange}
      >
        <p>Temperature and output constraints are managed automatically.</p>
      </Collapsible>,
    )

    const trigger = screen.getByRole('button', { name: /Model configuration/i })
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(
      screen.queryByText('Temperature and output constraints are managed automatically.'),
    ).not.toBeInTheDocument()

    await expectNoA11yViolations(container)

    await user.click(trigger)
    expect(onOpenChange).toHaveBeenCalledWith(true)
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    expect(
      screen.getByText('Temperature and output constraints are managed automatically.'),
    ).toBeVisible()

    await expectNoA11yViolations(container)

    trigger.focus()
    await user.keyboard('{Enter}')
    expect(onOpenChange).toHaveBeenCalledWith(false)
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
  })

  it('supports controlled open state and disabled state', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()

    const { rerender } = render(
      <Collapsible title="Release notes" open={false} onOpenChange={onOpenChange} disabled>
        <p>Version 1.2.0 details</p>
      </Collapsible>,
    )

    const trigger = screen.getByRole('button', { name: 'Release notes' })
    expect(trigger).toBeDisabled()

    await user.click(trigger)
    expect(onOpenChange).not.toHaveBeenCalled()

    rerender(
      <Collapsible title="Release notes" open onOpenChange={onOpenChange}>
        <p>Version 1.2.0 details</p>
      </Collapsible>,
    )

    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('Version 1.2.0 details')).toBeVisible()
  })

  it('supports compound composition with keepMounted', () => {
    render(
      <Collapsible variant="surface">
        <Collapsible.Trigger>Inspect trace</Collapsible.Trigger>
        <Collapsible.Panel keepMounted>
          <p>Trace payload</p>
        </Collapsible.Panel>
      </Collapsible>,
    )

    const trigger = screen.getByRole('button', { name: 'Inspect trace' })
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(screen.getByText('Trace payload')).toBeInTheDocument()
  })
})
