import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { AppShell } from './app-shell'

describe('AppShell', () => {
  it('renders skip link as first focusable element and semantic landmarks', async () => {
    const { container } = render(
      <AppShell
        header={<span>Brand Header</span>}
        sidebar={
          <nav aria-label="Primary">
            <a href="#dashboard">Dashboard</a>
          </nav>
        }
        footer={<span>Copyright 2026</span>}
      >
        <h1>Workspace Overview</h1>
        <p>Main application content.</p>
      </AppShell>,
    )

    const skipLink = screen.getByRole('link', { name: 'Skip to main content' })
    expect(skipLink).toHaveAttribute('href', '#main-content')

    expect(screen.getByRole('banner')).toHaveTextContent('Brand Header')
    expect(screen.getByRole('complementary', { name: 'Sidebar navigation' })).toBeInTheDocument()
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main-content')
    expect(screen.getByRole('contentinfo')).toHaveTextContent('Copyright 2026')

    await expectNoA11yViolations(container)
  })

  it('moves focus to main landmark when skip link is activated', async () => {
    const user = userEvent.setup()
    render(
      <AppShell mainId="workspace-main" skipLabel="Jump to workspace">
        <h1>Home</h1>
      </AppShell>,
    )

    const skipLink = screen.getByRole('link', { name: 'Jump to workspace' })
    expect(skipLink).toHaveAttribute('href', '#workspace-main')

    await user.tab()
    expect(skipLink).toHaveFocus()

    await user.click(skipLink)
    expect(screen.getByRole('main')).toHaveFocus()
  })

  it('opens mobile sidebar drawer, traps/manages focus, and restores focus on Escape', async () => {
    const user = userEvent.setup()
    const onSidebarOpenChange = vi.fn()

    const { container } = render(
      <AppShell
        header={<span>App Title</span>}
        sidebar={<a href="#settings">Settings</a>}
        onSidebarOpenChange={onSidebarOpenChange}
      >
        <h1>Content</h1>
      </AppShell>,
    )

    const toggleBtn = screen.getByRole('button', { name: 'Open navigation menu' })
    expect(toggleBtn).toHaveAttribute('aria-expanded', 'false')

    await user.click(toggleBtn)
    expect(onSidebarOpenChange).toHaveBeenCalledWith(true)
    expect(toggleBtn).toHaveAttribute('aria-expanded', 'true')

    const dialog = screen.getByRole('dialog', { name: 'Sidebar navigation' })
    expect(dialog).toBeInTheDocument()

    const closeBtn = screen.getByRole('button', { name: 'Close navigation menu' })
    expect(closeBtn).toHaveFocus()

    await expectNoA11yViolations(container)

    await user.keyboard('{Escape}')
    expect(onSidebarOpenChange).toHaveBeenLastCalledWith(false)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(toggleBtn).toHaveFocus()
  })

  it('renders without optional header, sidebar, or footer landmarks', async () => {
    const { container } = render(
      <AppShell>
        <h1>Standalone Page</h1>
      </AppShell>,
    )

    expect(screen.queryByRole('banner')).not.toBeInTheDocument()
    expect(screen.queryByRole('complementary')).not.toBeInTheDocument()
    expect(screen.queryByRole('contentinfo')).not.toBeInTheDocument()
    expect(screen.getByRole('main')).toHaveTextContent('Standalone Page')

    await expectNoA11yViolations(container)
  })

  it('toggles desktop sidebar visibility and uses fixed height flex-col aside without hidden/lg:block conflict', async () => {
    const user = userEvent.setup()
    const onDesktopSidebarOpenChange = vi.fn()

    const { container } = render(
      <AppShell
        header={<span>Brand</span>}
        sidebar={<a href="#inventory">Inventory</a>}
        onDesktopSidebarOpenChange={onDesktopSidebarOpenChange}
      >
        <h1>Catalog</h1>
      </AppShell>,
    )

    const aside = screen.getByRole('complementary', { name: 'Sidebar navigation' })
    expect(aside).toHaveClass('max-lg:hidden', 'lg:flex', 'lg:flex-col')
    expect(aside).not.toHaveClass('hidden', 'lg:block')
    expect(aside.firstElementChild).toHaveClass('flex-col', 'lg:h-[calc(100dvh-4rem)]')

    const desktopToggle = screen.getByRole('button', { name: 'Toggle navigation sidebar' })
    expect(desktopToggle).toHaveAttribute('aria-expanded', 'true')

    await user.click(desktopToggle)
    expect(onDesktopSidebarOpenChange).toHaveBeenCalledWith(false)
    expect(screen.queryByRole('complementary')).not.toBeInTheDocument()
    expect(desktopToggle).toHaveAttribute('aria-expanded', 'false')

    await user.click(desktopToggle)
    expect(onDesktopSidebarOpenChange).toHaveBeenLastCalledWith(true)
    expect(screen.getByRole('complementary', { name: 'Sidebar navigation' })).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })
})
