import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { BellIcon, HomeIcon, SettingsIcon, UsersIcon } from '../icon'
import { NavRail, type NavRailItem } from './nav-rail'

const navItems: NavRailItem[] = [
  { id: 'home', label: 'Home', icon: <HomeIcon className="size-5" /> },
  {
    id: 'team',
    label: 'Team',
    icon: <UsersIcon className="size-5" />,
    href: '#team',
  },
  {
    id: 'alerts',
    label: 'Alerts',
    icon: <BellIcon className="size-5" />,
    badge: 3,
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: <SettingsIcon className="size-5" />,
    disabled: true,
  },
]

describe('NavRail', () => {
  it('renders semantic navigation landmark with active item and updates selection', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()

    const { container } = render(
      <NavRail items={navItems} defaultActiveId="home" onSelect={onSelect} />,
    )

    expect(screen.getByRole('navigation', { name: 'Primary navigation' })).toBeInTheDocument()

    const homeBtn = screen.getByRole('button', { name: 'Home' })
    expect(homeBtn).toHaveAttribute('aria-current', 'page')

    const teamLink = screen.getByRole('link', { name: 'Team' })
    await user.click(teamLink)

    expect(onSelect).toHaveBeenCalledWith('team')
    expect(teamLink).toHaveAttribute('aria-current', 'page')
    expect(homeBtn).not.toHaveAttribute('aria-current')

    expect(screen.getByRole('button', { name: 'Alerts (3)' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Settings' })).toBeDisabled()

    await expectNoA11yViolations(container)
  })

  it('shows tooltip on keyboard focus and supports visible labels mode', async () => {
    const user = userEvent.setup()
    const { container, rerender } = render(<NavRail items={navItems} defaultActiveId="home" />)

    await user.tab()
    expect(screen.getByRole('button', { name: 'Home' })).toHaveFocus()
    expect(screen.getByText('Home')).toBeInTheDocument()

    rerender(<NavRail items={navItems} defaultActiveId="home" showLabels />)
    expect(screen.getByRole('button', { name: 'Home' })).toHaveTextContent('Home')
    expect(screen.getByRole('link', { name: 'Team' })).toHaveTextContent('Team')

    await expectNoA11yViolations(container)
  })
})
