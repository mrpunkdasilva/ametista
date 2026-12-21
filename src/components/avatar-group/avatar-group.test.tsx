import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { AvatarGroup, type AvatarGroupItem } from './avatar-group'

const sampleUsers: AvatarGroupItem[] = [
  { id: '1', alt: 'Ana Silva', initials: 'AS' },
  { id: '2', alt: 'Bruno Costa', initials: 'BC' },
  { id: '3', alt: 'Carla Dias', initials: 'CD' },
  { id: '4', alt: 'Diego Lima', initials: 'DL' },
  { id: '5', alt: 'Elena Souza', initials: 'ES' },
  { id: '6', alt: 'Felipe Rocha', initials: 'FR' },
]

describe('AvatarGroup', () => {
  it('renders visible avatars up to max and shows overflow count with accessible label', async () => {
    const { container } = render(
      <AvatarGroup items={sampleUsers} max={4} label="Project members" />,
    )

    expect(screen.getByRole('list', { name: 'Project members' })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Ana Silva' })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Diego Lima' })).toBeInTheDocument()
    expect(screen.queryByRole('img', { name: 'Elena Souza' })).not.toBeInTheDocument()

    expect(screen.getByText('+2')).toBeInTheDocument()
    expect(screen.getByText('2 more users')).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('does not render an overflow badge when items fit within max', () => {
    render(<AvatarGroup items={sampleUsers.slice(0, 3)} max={4} />)

    expect(screen.queryByText(/^\+/)).not.toBeInTheDocument()
  })

  it('renders an accessible interactive button when onOverflowClick is provided', async () => {
    const user = userEvent.setup()
    const onOverflowClick = vi.fn()

    const { container } = render(
      <AvatarGroup
        items={sampleUsers}
        max={3}
        overflowLabel={(count) => `Show ${count} additional collaborators`}
        onOverflowClick={onOverflowClick}
      />,
    )

    const overflowButton = screen.getByRole('button', {
      name: 'Show 3 additional collaborators',
    })
    expect(overflowButton).toHaveTextContent('+3')

    await user.click(overflowButton)
    expect(onOverflowClick).toHaveBeenCalledTimes(1)

    await expectNoA11yViolations(container)
  })

  it('returns null when items array is empty', () => {
    const { container } = render(<AvatarGroup items={[]} />)

    expect(container.firstChild).toBeNull()
  })
})
