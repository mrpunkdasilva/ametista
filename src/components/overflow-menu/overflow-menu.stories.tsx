import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { CopyIcon, DownloadIcon, EditIcon, ShareIcon, TrashIcon } from '../icon'
import { OverflowMenu } from './overflow-menu'

const meta: Meta<typeof OverflowMenu> = {
  title: 'Components/Overlay/OverflowMenu',
  component: OverflowMenu,
  tags: ['autodocs'],
  args: {
    label: 'Document actions',
    showMoreCount: true,
    items: [
      {
        id: 'edit',
        label: 'Edit',
        variant: 'primary',
        icon: <EditIcon aria-hidden="true" className="size-4" />,
        onSelect: fn(),
      },
      {
        id: 'share',
        label: 'Share',
        variant: 'secondary',
        icon: <ShareIcon aria-hidden="true" className="size-4" />,
        onSelect: fn(),
      },
      {
        id: 'download',
        label: 'Download',
        icon: <DownloadIcon aria-hidden="true" className="size-4" />,
        onSelect: fn(),
      },
      {
        id: 'duplicate',
        label: 'Duplicate',
        icon: <CopyIcon aria-hidden="true" className="size-4" />,
        onSelect: fn(),
      },
      {
        id: 'delete',
        label: 'Delete',
        icon: <TrashIcon aria-hidden="true" className="size-4" />,
        danger: true,
        separatorBefore: true,
        alwaysOverflow: true,
        onSelect: fn(),
      },
    ],
  },
  parameters: {
    docs: {
      description: {
        component:
          'Responsive toolbar overflow menu implementing the WAI-ARIA `toolbar` pattern with automatic width-based collapsing via `ResizeObserver` or an explicit `maxVisible` limit.',
      },
    },
  },
}

export default meta

type Story = StoryObj<typeof OverflowMenu>

export const ResponsiveContainer: Story = {
  render: (args) => (
    <div className="max-w-md rounded-am-md border border-am-border bg-am-surface p-3">
      <OverflowMenu {...args} />
    </div>
  ),
}

export const FixedVisibleCap: Story = {
  args: {
    maxVisible: 2,
  },
}
