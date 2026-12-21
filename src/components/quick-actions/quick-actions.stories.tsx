import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Badge } from '../badge'
import { DownloadIcon, PlusIcon, SearchIcon, ShareIcon, SparklesIcon, UploadIcon } from '../icon'
import { QuickActions } from './quick-actions'

const meta: Meta<typeof QuickActions> = {
  title: 'Components/Actions/QuickActions',
  component: QuickActions,
  tags: ['autodocs'],
  args: {
    title: 'Quick actions',
    columns: 3,
    layout: 'tile',
    items: [
      {
        id: 'create',
        label: 'New project',
        description: 'Create from a verified template',
        icon: <PlusIcon className="size-5" />,
        shortcut: 'N',
        tone: 'primary',
        onClick: fn(),
      },
      {
        id: 'summarize',
        label: 'Generate summary',
        description: 'Extract key takeaways',
        icon: <SparklesIcon className="size-5" />,
        badge: <Badge tone="primary">AI</Badge>,
        onClick: fn(),
      },
      {
        id: 'import',
        label: 'Import data',
        description: 'CSV or JSON payload',
        icon: <UploadIcon className="size-5" />,
        onClick: fn(),
      },
      {
        id: 'search',
        label: 'Find records',
        description: 'Filter across workspaces',
        icon: <SearchIcon className="size-5" />,
        shortcut: '/',
        onClick: fn(),
      },
      {
        id: 'export',
        label: 'Export report',
        description: 'Download signed PDF',
        icon: <DownloadIcon className="size-5" />,
        onClick: fn(),
      },
      {
        id: 'share',
        label: 'Share access',
        description: 'Invite team members',
        icon: <ShareIcon className="size-5" />,
        onClick: fn(),
      },
    ],
  },
  parameters: {
    docs: {
      description: {
        component:
          'Responsive grid of primary shortcut action buttons and navigation links with 44px+ touch targets, keyboard shortcut badges, and zero-CLS hover states.',
      },
    },
  },
}

export default meta

type Story = StoryObj<typeof QuickActions>

export const Default: Story = {}

export const RowLayout: Story = {
  args: {
    layout: 'row',
    columns: 2,
  },
}
