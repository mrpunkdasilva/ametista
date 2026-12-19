import type { Meta, StoryObj } from '@storybook/react-vite'
import { BarChart3, Home, Package, Settings, Users } from 'lucide-react'
import { useState } from 'react'
import { Badge } from '../../components/badge/badge'
import { SidebarNavigation } from './sidebar-navigation'

const meta: Meta<typeof SidebarNavigation> = {
  title: 'Sections/Navigation/SidebarNavigation',
  component: SidebarNavigation,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Vertical sidebar navigation with groups, expandable submenus, badges, and collapsed icon-only mode.',
      },
    },
  },
}

export default meta

type Story = StoryObj<typeof SidebarNavigation>

function SidebarDemo({
  collapsed = false,
  withSubmenus = false,
}: {
  collapsed?: boolean
  withSubmenus?: boolean
}) {
  const [active, setActive] = useState('overview')
  return (
    <div className="mx-auto max-w-xs p-6 sm:p-8">
      <div className="rounded-am-lg border border-am-border bg-am-surface p-3 shadow-am-sm">
        <SidebarNavigation
          collapsed={collapsed}
          groups={[
            {
              id: 'main',
              title: 'Main',
              items: [
                {
                  id: 'overview',
                  label: 'Overview',
                  icon: <Home aria-hidden="true" className="size-4" />,
                  active: active === 'overview',
                  onClick: () => setActive('overview'),
                },
                ...(withSubmenus
                  ? [
                      {
                        id: 'catalog',
                        label: 'Catalog',
                        icon: <Package aria-hidden="true" className="size-4" />,
                        children: [
                          {
                            id: 'meds',
                            label: 'Medications',
                            active: active === 'meds',
                            onClick: () => setActive('meds'),
                          },
                          {
                            id: 'dermo',
                            label: 'Skincare',
                            active: active === 'dermo',
                            onClick: () => setActive('dermo'),
                          },
                        ],
                      },
                    ]
                  : []),
                {
                  id: 'reports',
                  label: 'Reports',
                  icon: <BarChart3 aria-hidden="true" className="size-4" />,
                  badge: <Badge>12</Badge>,
                  active: active === 'reports',
                  onClick: () => setActive('reports'),
                },
              ],
            },
            {
              id: 'workspace',
              title: 'Team',
              items: [
                {
                  id: 'members',
                  label: 'Members',
                  icon: <Users aria-hidden="true" className="size-4" />,
                  active: active === 'members',
                  onClick: () => setActive('members'),
                },
                {
                  id: 'settings',
                  label: 'Settings',
                  icon: <Settings aria-hidden="true" className="size-4" />,
                  active: active === 'settings',
                  onClick: () => setActive('settings'),
                },
              ],
            },
          ]}
        />
      </div>
    </div>
  )
}

export const Grouped: Story = { render: () => <SidebarDemo /> }
export const WithSubmenus: Story = { render: () => <SidebarDemo withSubmenus /> }
export const CollapsedIcons: Story = { render: () => <SidebarDemo collapsed /> }
