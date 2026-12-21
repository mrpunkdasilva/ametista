import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { PlusIcon } from '../icon'
import { FloatingActionButton } from './floating-action-button'

describe('FloatingActionButton', () => {
  it('renders an accessible button with mandatory label and passes axe-core checks', async () => {
    const { container } = render(
      <FloatingActionButton
        label="Create item"
        icon={<PlusIcon className="size-6" />}
        position="static"
      />,
    )

    const button = screen.getByRole('button', { name: 'Create item' })
    expect(button).toHaveAttribute('type', 'button')
    expect(button).toHaveAttribute('title', 'Create item')

    await expectNoA11yViolations(container)
  })

  it('renders visible text in extended mode and includes badge in accessible label', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()

    const { container } = render(
      <FloatingActionButton
        label="New message"
        icon={<PlusIcon className="size-5" />}
        extended
        badge={3}
        position="static"
        onClick={onClick}
      />,
    )

    const button = screen.getByRole('button', { name: 'New message (3)' })
    expect(screen.getByText('New message')).toBeInTheDocument()
    expect(screen.getByText('3')).toBeInTheDocument()

    await user.click(button)
    expect(onClick).toHaveBeenCalledTimes(1)

    await expectNoA11yViolations(container)
  })

  it('applies fixed viewport positioning and loading aria-busy state', () => {
    render(
      <FloatingActionButton
        label="Save changes"
        icon={<PlusIcon className="size-6" />}
        position="bottom-left"
        loading
      />,
    )

    const button = screen.getByRole('button', { name: 'Save changes' })
    expect(button).toBeDisabled()
    expect(button).toHaveAttribute('aria-busy', 'true')
    expect(button.className).toContain('fixed')
    expect(button.className).toContain('bottom-6')
    expect(button.className).toContain('left-6')
  })
})
