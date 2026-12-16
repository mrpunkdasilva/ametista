import type { Meta, StoryObj } from '@storybook/react-vite'
import { LogOut, Settings, User } from 'lucide-react'
import { fn } from 'storybook/test'
import { AvatarMenu } from './avatar-menu'

const meta: Meta<typeof AvatarMenu> = {
  title: 'Sections/Menus/AvatarMenu',
  component: AvatarMenu,
  tags: ['autodocs'],
  args: {
    user: {
      name: 'Ana Clara',
      email: 'ana@opala.dev',
      initials: 'AC',
    },
    showName: true,
    items: [
      {
        id: 'profile',
        label: 'My profile',
        icon: <User aria-hidden="true" className="size-4" />,
        onSelect: fn(),
      },
      {
        id: 'settings',
        label: 'Preferences',
        icon: <Settings aria-hidden="true" className="size-4" />,
        onSelect: fn(),
      },
      {
        id: 'logout',
        label: 'Sign out',
        icon: <LogOut aria-hidden="true" className="size-4" />,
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
          'Account dropdown menu triggered by an Avatar, displaying name, email, and profile actions with full keyboard navigation.',
      },
    },
  },
}

export default meta

type Story = StoryObj<typeof AvatarMenu>

export const Default: Story = {}

export const AvatarOnly: Story = {
  args: {
    showName: false,
  },
}
