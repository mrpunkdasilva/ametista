import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { FolderIcon, HomeIcon, SettingsIcon, UsersIcon } from '../icon'
import { expectNoA11yViolations } from '../../tests/a11y'
import { SidebarNav, type SidebarNavSection } from './sidebar-nav'

const sampleSections: readonly SidebarNavSection[] = [
  {
    id: 'workspace',
    label: 'Workspace',
    items: [
      {
        id: 'overview',
        label: 'Overview',
        href: '/overview',
        icon: <HomeIcon aria-hidden="true" className="size-4" />,
        active: true,
      },
      {
        id: 'projects',
        label: 'Projects',
        icon: <FolderIcon aria-hidden="true" className="size-4" />,
        items: [
          { id: 'active-projects', label: 'Active', href: '/projects/active' },
          { id: 'archived-projects', label: 'Archived', href: '/projects/archived' },
        ],
      },
      {
        id: 'team',
        label: 'Team',
        href: '/team',
        icon: <UsersIcon aria-hidden="true" className="size-4" />,
        items: [{ id: 'roles', label: 'Roles & access', href: '/team/roles' }],
      },
    ],
  },
  {
    id: 'system',
    label: 'System',
    collapsible: true,
    defaultExpanded: true,
    items: [
      {
        id: 'settings',
        label: 'Settings',
        href: '/settings',
        icon: <SettingsIcon aria-hidden="true" className="size-4" />,
      },
    ],
  },
]

describe('SidebarNav', () => {
  it('renders semantic navigation landmark with active link and passes axe-core', async () => {
    const { container } = render(
      <SidebarNav label="Primary sidebar" sections={sampleSections} collapsible />,
    )

    const nav = screen.getByRole('navigation', { name: 'Primary sidebar' })
    expect(nav).toBeInTheDocument()

    const activeLink = screen.getByRole('link', { name: 'Overview' })
    expect(activeLink).toHaveAttribute('aria-current', 'page')

    await expectNoA11yViolations(container)
  })

  it('expands and collapses hierarchical items and collapsible sections', async () => {
    const user = userEvent.setup()

    const { container } = render(<SidebarNav label="App navigation" sections={sampleSections} />)

    const projectsBtn = screen.getByRole('button', { name: 'Projects' })
    expect(projectsBtn).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('link', { name: 'Active' })).not.toBeInTheDocument()

    await user.click(projectsBtn)
    expect(projectsBtn).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('link', { name: 'Active' })).toBeInTheDocument()

    const teamSubmenuBtn = screen.getByRole('button', { name: 'Toggle Team submenu' })
    expect(teamSubmenuBtn).toHaveAttribute('aria-expanded', 'false')
    await user.click(teamSubmenuBtn)
    expect(teamSubmenuBtn).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('link', { name: 'Roles & access' })).toBeInTheDocument()

    const systemSectionBtn = screen.getByRole('button', { name: 'System' })
    expect(systemSectionBtn).toHaveAttribute('aria-expanded', 'true')
    await user.click(systemSectionBtn)
    expect(systemSectionBtn).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('link', { name: 'Settings' })).not.toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('collapses to rail mode while preserving accessible item names', async () => {
    const user = userEvent.setup()
    const onCollapsedChange = vi.fn()

    const { container } = render(
      <SidebarNav
        label="Workspace navigation"
        sections={sampleSections}
        collapsible
        onCollapsedChange={onCollapsedChange}
      />,
    )

    const toggleBtn = screen.getByRole('button', { name: 'Collapse sidebar' })
    expect(toggleBtn).toHaveAttribute('aria-expanded', 'true')

    await user.click(toggleBtn)
    expect(onCollapsedChange).toHaveBeenCalledWith(true)

    const expandBtn = screen.getByRole('button', { name: 'Expand sidebar' })
    expect(expandBtn).toHaveAttribute('aria-expanded', 'false')
    expect(screen.getByRole('link', { name: 'Overview' })).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })
})
