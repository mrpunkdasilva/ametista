import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { CopyIcon, EditIcon, HomeIcon, SearchIcon, SettingsIcon } from '../icon'
import { Dock, type DockItem } from './dock'

const sampleItems: DockItem[] = [
  { id: 'home', label: 'Home', icon: <HomeIcon className="size-4" />, active: true },
  { id: 'search', label: 'Search', icon: <SearchIcon className="size-4" /> },
  { id: 'edit', label: 'Edit', icon: <EditIcon className="size-4" />, disabled: true },
  {
    id: 'copy',
    label: 'Copy',
    icon: <CopyIcon className="size-4" />,
    separatorBefore: true,
    badge: 3,
  },
  { id: 'settings', label: 'Settings', icon: <SettingsIcon className="size-4" /> },
]

describe('Dock', () => {
  it('renders an accessible toolbar with labeled icon actions and passes axe-core', async () => {
    const { container } = render(<Dock items={sampleItems} label="Workspace actions" />)

    const toolbar = screen.getByRole('toolbar', { name: 'Workspace actions' })
    expect(toolbar).toHaveAttribute('aria-orientation', 'horizontal')
    expect(screen.getByRole('button', { name: 'Home' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'Copy (3)' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Edit' })).toBeDisabled()
    expect(screen.getByRole('separator')).toHaveAttribute('aria-orientation', 'vertical')

    await expectNoA11yViolations(container)
  })

  it('invokes item onClick and navigates enabled items with arrow keys, Home, and End', async () => {
    const user = userEvent.setup()
    const onSearch = vi.fn()
    const items: DockItem[] = [
      { id: 'home', label: 'Home', icon: <HomeIcon className="size-4" /> },
      { id: 'search', label: 'Search', icon: <SearchIcon className="size-4" />, onClick: onSearch },
      { id: 'edit', label: 'Edit', icon: <EditIcon className="size-4" />, disabled: true },
      { id: 'settings', label: 'Settings', icon: <SettingsIcon className="size-4" /> },
    ]

    render(<Dock items={items} />)

    const homeBtn = screen.getByRole('button', { name: 'Home' })
    const searchBtn = screen.getByRole('button', { name: 'Search' })
    const settingsBtn = screen.getByRole('button', { name: 'Settings' })

    await user.tab()
    expect(homeBtn).toHaveFocus()

    await user.keyboard('{ArrowRight}')
    expect(searchBtn).toHaveFocus()

    await user.keyboard('{Enter}')
    expect(onSearch).toHaveBeenCalledTimes(1)

    await user.keyboard('{ArrowRight}')
    expect(settingsBtn).toHaveFocus()

    await user.keyboard('{Home}')
    expect(homeBtn).toHaveFocus()

    await user.keyboard('{End}')
    expect(settingsBtn).toHaveFocus()
  })

  it('supports vertical orientation arrow navigation and tooltip display on focus', async () => {
    const user = userEvent.setup()
    const items: DockItem[] = [
      {
        id: 'home',
        label: 'Home',
        tooltip: 'Go to dashboard',
        icon: <HomeIcon className="size-4" />,
      },
      { id: 'settings', label: 'Settings', icon: <SettingsIcon className="size-4" /> },
    ]

    const { container } = render(<Dock items={items} orientation="vertical" />)

    const toolbar = screen.getByRole('toolbar')
    expect(toolbar).toHaveAttribute('aria-orientation', 'vertical')

    await user.tab()
    expect(screen.getByRole('button', { name: 'Home' })).toHaveFocus()
    expect(await screen.findByText('Go to dashboard')).toBeInTheDocument()

    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('button', { name: 'Settings' })).toHaveFocus()

    await expectNoA11yViolations(container)
  })
})
