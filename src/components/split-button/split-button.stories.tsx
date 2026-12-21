import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { CopyIcon, DownloadIcon, TrashIcon } from '../icon'
import { SplitButton } from './split-button'

const meta: Meta<typeof SplitButton> = {
  title: 'Components/Actions/SplitButton',
  component: SplitButton,
  tags: ['autodocs'],
  args: {
    label: 'Publish',
    onClick: fn(),
    items: [
      {
        id: 'schedule',
        label: 'Schedule for later',
        onSelect: fn(),
      },
      {
        id: 'duplicate',
        label: 'Duplicate draft',
        icon: <CopyIcon aria-hidden="true" className="size-4" />,
        onSelect: fn(),
      },
      {
        id: 'export',
        label: 'Export JSON',
        icon: <DownloadIcon aria-hidden="true" className="size-4" />,
        onSelect: fn(),
      },
      {
        id: 'discard',
        label: 'Discard changes',
        icon: <TrashIcon aria-hidden="true" className="size-4" />,
        danger: true,
        separatorBefore: true,
        onSelect: fn(),
      },
    ],
  },
  parameters: {
    docs: {
      description: {
        component:
          'Primary action button paired with a secondary Base UI dropdown menu for contextual alternative actions.',
      },
    },
  },
}

export default meta

type Story = StoryObj<typeof SplitButton>

export const Primary: Story = {}

export const Secondary: Story = {
  args: {
    variant: 'secondary',
    label: 'Download',
  },
}

export const Tertiary: Story = {
  args: {
    variant: 'tertiary',
    label: 'Run checks',
  },
}

export const Danger: Story = {
  args: {
    variant: 'danger',
    label: 'Delete item',
  },
}

export const Loading: Story = {
  args: {
    loading: true,
    label: 'Saving',
  },
}
