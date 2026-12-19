import type { Meta, StoryObj } from '@storybook/react-vite'
import { FolderIcon, PlusIcon, SearchIcon } from '../icon'
import { Button } from '../button/button'
import { EmptyState } from './empty-state'

const meta = {
  title: 'Components/Data Display/EmptyState',
  component: EmptyState,
  tags: ['autodocs'],
  args: {
    title: 'No projects found',
    description: 'Create a new project or adjust your search filters to continue.',
  },
  argTypes: {
    compact: { control: 'boolean' },
  },
  parameters: {
    docs: {
      description: {
        component:
          'Empty state for lists, tables, and contentless areas. Supports decorative icon, description, and primary/secondary actions.',
      },
    },
  },
} satisfies Meta<typeof EmptyState>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    icon: <FolderIcon className="size-6" />,
    action: (
      <Button startIcon={<PlusIcon aria-hidden="true" className="size-4" />}>New project</Button>
    ),
    secondaryAction: <Button variant="secondary">Import</Button>,
  },
}

export const Compact: Story = {
  args: {
    compact: true,
    icon: <SearchIcon className="size-5" />,
    title: 'No search results',
    description: 'Try using more general terms.',
    action: (
      <Button size="sm" variant="tertiary">
        Clear filters
      </Button>
    ),
  },
}

export const TextOnly: Story = {
  args: {
    title: 'Empty inbox',
    description: 'You have read all pending notifications.',
  },
}
