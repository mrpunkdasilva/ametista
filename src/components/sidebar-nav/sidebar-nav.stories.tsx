import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { fn } from 'storybook/test'
import { Badge } from '../badge'
import { FolderIcon, HomeIcon, LayersIcon, SettingsIcon, UsersIcon } from '../icon'
import { SidebarNav, type SidebarNavSection } from './sidebar-nav'

const sections: readonly SidebarNavSection[] = [
  {
    id: 'main',
    label: 'Workspace',
    items: [
      {
        id: 'dashboard',
        label: 'Overview',
        href: '#overview',
        icon: <HomeIcon aria-hidden="true" className="size-4" />,
      },
      {
        id: 'projects',
        label: 'Projects',
        icon: <FolderIcon aria-hidden="true" className="size-4" />,
        defaultExpanded: true,
        items: [
          { id: 'active', label: 'Active', href: '#projects-active' },
          { id: 'templates', label: 'Templates', href: '#projects-templates' },
          {
            id: 'archive',
            label: 'Archive',
            items: [{ id: '2025', label: '2025 records', href: '#archive-2025' }],
          },
        ],
      },
      {
        id: 'components',
        label: 'Components',
        href: '#components',
        icon: <LayersIcon aria-hidden="true" className="size-4" />,
        badge: <Badge tone="primary">24</Badge>,
      },
    ],
  },
  {
    id: 'admin',
    label: 'Administration',
    collapsible: true,
    defaultExpanded: true,
    items: [
      {
        id: 'team',
        label: 'Members',
        href: '#team',
        icon: <UsersIcon aria-hidden="true" className="size-4" />,
      },
      {
        id: 'settings',
        label: 'Settings',
        href: '#settings',
        icon: <SettingsIcon aria-hidden="true" className="size-4" />,
      },
    ],
  },
]

const meta = {
  title: 'Components/Navigation/SidebarNav',
  component: SidebarNav,
  tags: ['autodocs'],
  args: {
    label: 'Primary navigation',
    sections,
    activeId: 'dashboard',
    collapsible: true,
    onNavigate: fn(),
  },
  parameters: {
    docs: {
      description: {
        component:
          'Collapsible hierarchical sidebar navigation using semantic `<nav>`, `<ul>`, `<a>`, and `aria-expanded` disclosures.',
      },
    },
  },
  render: (args) => (
    <div className="flex min-h-96 overflow-hidden rounded-am-lg border border-am-border">
      <SidebarNav
        {...args}
        header={<span className="text-sm font-semibold text-am-foreground">Ametista</span>}
        footer={<span className="text-xs text-am-muted">v0.1.1</span>}
      />
      <div className="flex-1 bg-am-background p-6 text-sm text-am-muted">Main content area</div>
    </div>
  ),
} satisfies Meta<typeof SidebarNav>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const CollapsedRail: Story = {
  args: {
    defaultCollapsed: true,
  },
}

function InteractiveControlledDemo() {
  const [activeId, setActiveId] = useState('dashboard')
  const [collapsed, setCollapsed] = useState(false)

  return (
    <div className="flex min-h-96 overflow-hidden rounded-am-lg border border-am-border">
      <SidebarNav
        label="Workspace navigation"
        sections={sections}
        activeId={activeId}
        collapsible
        collapsed={collapsed}
        onCollapsedChange={setCollapsed}
        onNavigate={(item) => setActiveId(item.id)}
        header={<span className="text-sm font-semibold text-am-foreground">Ametista</span>}
      />
      <div className="flex-1 bg-am-background p-6 text-sm text-am-foreground">
        Active route: <strong>{activeId}</strong>
      </div>
    </div>
  )
}

export const InteractiveControlled: Story = {
  render: () => <InteractiveControlledDemo />,
}
