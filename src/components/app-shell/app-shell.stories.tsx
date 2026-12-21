import type { Meta, StoryObj } from '@storybook/react-vite'
import { HomeIcon, SettingsIcon, UsersIcon } from '../icon'
import { AppShell } from './app-shell'

const meta = {
  title: 'Components/Layout/AppShell',
  component: AppShell,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Responsive application layout shell featuring a first-focus skip link, semantic landmarks (`header`, `aside`, `main`, `footer`), sticky header scroll-padding, and a keyboard-accessible mobile drawer.',
      },
    },
  },
} satisfies Meta<typeof AppShell>

export default meta
type Story = StoryObj<typeof meta>

const sampleSidebar = (
  <nav aria-label="Workspace">
    <ul className="m-0 flex list-none flex-col gap-1 p-0">
      <li>
        <a
          href="#overview"
          aria-current="page"
          className="flex min-h-11 items-center gap-2.5 rounded-am-md bg-am-secondary px-3 py-2 text-sm font-semibold text-am-secondary-fg"
        >
          <HomeIcon aria-hidden="true" className="size-4" />
          <span>Overview</span>
        </a>
      </li>
      <li>
        <a
          href="#team"
          className="flex min-h-11 items-center gap-2.5 rounded-am-md px-3 py-2 text-sm font-medium text-am-foreground hover:bg-am-surface-muted"
        >
          <UsersIcon aria-hidden="true" className="size-4" />
          <span>Team</span>
        </a>
      </li>
      <li>
        <a
          href="#settings"
          className="flex min-h-11 items-center gap-2.5 rounded-am-md px-3 py-2 text-sm font-medium text-am-foreground hover:bg-am-surface-muted"
        >
          <SettingsIcon aria-hidden="true" className="size-4" />
          <span>Settings</span>
        </a>
      </li>
    </ul>
  </nav>
)

export const Default: Story = {
  args: {
    header: (
      <div className="flex items-center justify-between">
        <span className="text-base font-semibold">Ametista Studio</span>
        <span className="text-xs text-am-muted">v1.0</span>
      </div>
    ),
    sidebar: sampleSidebar,
    footer: <p className="text-xs text-am-muted">Opala Consultoria · Accessible by default</p>,
    children: (
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-sm text-am-muted">
          Press Tab on initial load to reveal the skip link and jump directly to main content.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-am-lg border border-am-border bg-am-surface p-5 shadow-am-sm">
            <h2 className="text-base font-semibold">Active Projects</h2>
            <p className="mt-1 text-sm text-am-muted">12 workspaces running smoothly.</p>
          </div>
          <div className="rounded-am-lg border border-am-border bg-am-surface p-5 shadow-am-sm">
            <h2 className="text-base font-semibold">Accessibility Score</h2>
            <p className="mt-1 text-sm text-am-muted">WCAG 2.2 AA verified.</p>
          </div>
        </div>
      </div>
    ),
  },
}

export const MinimalWithoutSidebar: Story = {
  args: {
    maxWidth: 'content',
    header: <span className="text-base font-semibold">Account Portal</span>,
    children: (
      <div className="flex flex-col gap-3">
        <h1 className="text-2xl font-bold">Preferences</h1>
        <p className="text-sm text-am-muted">
          Layout shell adapts cleanly when optional sidebar and footer slots are omitted.
        </p>
      </div>
    ),
  },
}
