import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { BellIcon, HomeIcon, SearchIcon, UserIcon } from '../icon'
import { BottomNavigation, type BottomNavigationItem } from './bottom-navigation'

const navItems: BottomNavigationItem[] = [
  { id: 'home', label: 'Home', icon: <HomeIcon className="size-5" /> },
  { id: 'search', label: 'Search', icon: <SearchIcon className="size-5" /> },
  { id: 'alerts', label: 'Alerts', icon: <BellIcon className="size-5" />, badge: 4 },
  { id: 'profile', label: 'Profile', icon: <UserIcon className="size-5" />, disabled: true },
]

describe('BottomNavigation', () => {
  it('renders navigation landmark with aria-current on the active item and passes axe-core', async () => {
    const { container } = render(
      <BottomNavigation items={navItems} defaultActiveId="home" position="static" />,
    )

    expect(screen.getByRole('navigation', { name: 'Bottom navigation' })).toBeInTheDocument()

    const homeButton = screen.getByRole('button', { name: 'Home' })
    const searchButton = screen.getByRole('button', { name: 'Search' })
    expect(homeButton).toHaveAttribute('aria-current', 'page')
    expect(searchButton).not.toHaveAttribute('aria-current')

    await expectNoA11yViolations(container)
  })

  it('updates active item on click and triggers onValueChange', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()

    render(
      <BottomNavigation
        items={navItems}
        defaultActiveId="home"
        position="static"
        onValueChange={onValueChange}
      />,
    )

    const alertsButton = screen.getByRole('button', { name: /Alerts/ })
    await user.click(alertsButton)

    expect(onValueChange).toHaveBeenCalledWith('alerts', navItems[2])
    expect(alertsButton).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('button', { name: 'Home' })).not.toHaveAttribute('aria-current')
  })

  it('renders links with aria-current when href is provided', async () => {
    const linkItems: BottomNavigationItem[] = [
      { id: 'home', label: 'Home', href: '#home', icon: <HomeIcon className="size-5" /> },
      { id: 'search', label: 'Search', href: '#search', icon: <SearchIcon className="size-5" /> },
    ]

    const { container } = render(
      <BottomNavigation items={linkItems} activeId="search" position="static" />,
    )

    const searchLink = screen.getByRole('link', { name: 'Search' })
    expect(searchLink).toHaveAttribute('href', '#search')
    expect(searchLink).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Home' })).not.toHaveAttribute('aria-current')

    await expectNoA11yViolations(container)
  })

  it('provides accessible names when showLabels is false', async () => {
    const { container } = render(
      <BottomNavigation items={navItems} showLabels={false} position="static" />,
    )

    expect(screen.getByRole('button', { name: 'Home' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Alerts (4)' })).toBeInTheDocument()
    await expectNoA11yViolations(container)
  })
})
