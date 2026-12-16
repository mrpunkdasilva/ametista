import type { Meta, StoryObj } from '@storybook/react-vite'
import { FilePlus, Home, Settings, User } from 'lucide-react'
import { useState } from 'react'
import { Button } from '../button/button'
import { CommandPalette } from './command-palette'

const sampleGroups = [
  {
    heading: 'Navigation',
    items: [
      {
        id: 'home',
        label: 'Go to home',
        shortcut: 'G H',
        icon: <Home className="size-4" />,
        onSelect: () => {},
      },
      {
        id: 'profile',
        label: 'Open profile',
        shortcut: 'G P',
        icon: <User className="size-4" />,
        onSelect: () => {},
      },
    ],
  },
  {
    heading: 'Actions',
    items: [
      {
        id: 'new-doc',
        label: 'Create new document',
        shortcut: 'C',
        icon: <FilePlus className="size-4" />,
        onSelect: () => {},
      },
      {
        id: 'settings',
        label: 'Account settings',
        shortcut: 'Ctrl+,',
        icon: <Settings className="size-4" />,
        onSelect: () => {},
      },
    ],
  },
] as const

const meta = {
  title: 'Components/Overlay/CommandPalette',
  component: CommandPalette,
  tags: ['autodocs'],
  args: {
    groups: sampleGroups,
    placeholder: 'Search commands...',
  },
  parameters: {
    docs: {
      description: {
        component:
          'Command palette built with `@base-ui/react/dialog`. Supports real-time filtering and navigation with arrow keys, Home, End, and Enter.',
      },
    },
  },
} satisfies Meta<typeof CommandPalette>

export default meta
type Story = StoryObj<typeof meta>

function ControlledPalette(args: React.ComponentProps<typeof CommandPalette>) {
  const [open, setOpen] = useState(false)
  return (
    <CommandPalette
      {...args}
      open={open}
      onOpenChange={setOpen}
      trigger={<Button variant="secondary">Open command palette</Button>}
    />
  )
}

export const Default: Story = {
  render: (args) => <ControlledPalette {...args} />,
}

export const WithUncontrolledTrigger: Story = {
  args: {
    trigger: <Button>Search actions</Button>,
  },
}
