import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { AmetistaMarkIcon, BellIcon, FolderIcon, HomeIcon, SettingsIcon, UsersIcon } from '../icon'
import { NavRail, type NavRailItem } from './nav-rail'

const items: NavRailItem[] = [
  { id: 'overview', label: 'Overview', icon: <HomeIcon className="size-5" /> },
  { id: 'projects', label: 'Projects', icon: <FolderIcon className="size-5" /> },
  { id: 'team', label: 'Team', icon: <UsersIcon className="size-5" /> },
  { id: 'inbox', label: 'Inbox', icon: <BellIcon className="size-5" />, badge: 4 },
  { id: 'settings', label: 'Settings', icon: <SettingsIcon className="size-5" />, disabled: true },
]

const meta = {
  title: 'Components/Navigation/NavRail',
  component: NavRail,
  tags: ['autodocs'],
  args: {
    items,
    defaultActiveId: 'overview',
    onSelect: fn(),
    header: (
      <span className="inline-flex size-10 items-center justify-center rounded-am-md bg-am-primary text-am-primary-fg">
        <AmetistaMarkIcon aria-hidden="true" className="size-5" />
      </span>
    ),
  },
  decorators: [
    (Story) => (
      <div className="flex h-80 border border-am-border bg-am-background">
        <Story />
      </div>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component:
          'Compact vertical navigation rail with semantic `<nav>` landmark, `aria-current="page"` indicator, optional badges, and tooltips.',
      },
    },
  },
} satisfies Meta<typeof NavRail>

export default meta
type Story = StoryObj<typeof meta>

export const Compact: Story = {}

export const WithLabels: Story = {
  args: {
    showLabels: true,
  },
}
