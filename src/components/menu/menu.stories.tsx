import type { Meta, StoryObj } from '@storybook/react-vite'
import { CopyIcon, SparklesIcon, TrashIcon } from '../icon'
import { fn } from 'storybook/test'
import { Button } from '../button/button'
import { Menu } from './menu'

const meta: Meta<typeof Menu> = {
  title: 'Components/Overlay/Menu',
  component: Menu,
  tags: ['autodocs'],
  args: {
    trigger: <Button variant="secondary">Actions</Button>,
    items: [
      {
        id: 'summarize',
        label: 'Summarize with AI',
        icon: <SparklesIcon aria-hidden="true" className="size-4" />,
        onSelect: fn(),
      },
      {
        id: 'copy',
        label: 'Copy text',
        icon: <CopyIcon aria-hidden="true" className="size-4" />,
        onSelect: fn(),
      },
      {
        id: 'delete',
        label: 'Delete item',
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
          'Action dropdown menu built on Base UI (`role="menu"` and `role="menuitem"`), with arrow-key navigation, Escape to close, and automatic focus restoration.',
      },
    },
  },
}

export default meta

type Story = StoryObj<typeof Menu>

export const Default: Story = {}
