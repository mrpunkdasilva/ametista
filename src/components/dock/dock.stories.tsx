import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import {
  CopyIcon,
  EditIcon,
  HomeIcon,
  SearchIcon,
  SettingsIcon,
  ShareIcon,
  TrashIcon,
} from '../icon'
import { Dock, type DockItem } from './dock'

const defaultItems: DockItem[] = [
  { id: 'home', label: 'Home', icon: <HomeIcon className="size-4" />, active: true, onClick: fn() },
  { id: 'search', label: 'Search', icon: <SearchIcon className="size-4" />, onClick: fn() },
  { id: 'edit', label: 'Edit', icon: <EditIcon className="size-4" />, onClick: fn() },
  {
    id: 'copy',
    label: 'Duplicate',
    icon: <CopyIcon className="size-4" />,
    separatorBefore: true,
    onClick: fn(),
  },
  {
    id: 'share',
    label: 'Share',
    icon: <ShareIcon className="size-4" />,
    badge: 2,
    onClick: fn(),
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: <SettingsIcon className="size-4" />,
    separatorBefore: true,
    onClick: fn(),
  },
]

const meta = {
  title: 'Components/Actions/Dock',
  component: Dock,
  tags: ['autodocs'],
  args: {
    items: defaultItems,
    label: 'Quick actions',
    orientation: 'horizontal',
    variant: 'elevated',
    size: 'md',
  },
  parameters: {
    docs: {
      description: {
        component:
          'Compact icon action dock with accessible tooltips, WAI-ARIA toolbar keyboard navigation, optional separators, and compositor-only hover states.',
      },
    },
  },
} satisfies Meta<typeof Dock>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Vertical: Story = {
  args: {
    orientation: 'vertical',
  },
}

export const CompactMuted: Story = {
  args: {
    size: 'sm',
    variant: 'muted',
    items: [
      ...defaultItems.slice(0, 4),
      { id: 'delete', label: 'Delete', icon: <TrashIcon className="size-4" />, disabled: true },
    ],
  },
}
