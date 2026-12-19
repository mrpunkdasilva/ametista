import type { Meta, StoryObj } from '@storybook/react-vite'
import { BookOpen, Home, Layers, Settings } from 'lucide-react'
import { Button } from '../../components/button/button'
import { HamburgerMenu } from './hamburger-menu'

const meta: Meta<typeof HamburgerMenu> = {
  title: 'Sections/Menus/HamburgerMenu',
  component: HamburgerMenu,
  tags: ['autodocs'],
  args: {
    title: 'Navigation',
    description: 'Access the main sections of the application.',
    items: [
      {
        id: 'home',
        label: 'Home',
        href: '#home',
        icon: <Home aria-hidden="true" className="size-4" />,
        active: true,
      },
      {
        id: 'components',
        label: 'Components',
        href: '#components',
        icon: <Layers aria-hidden="true" className="size-4" />,
      },
      {
        id: 'docs',
        label: 'Documentation',
        href: '#docs',
        icon: <BookOpen aria-hidden="true" className="size-4" />,
      },
      {
        id: 'settings',
        label: 'Settings',
        href: '#settings',
        icon: <Settings aria-hidden="true" className="size-4" />,
      },
    ],
    footer: (
      <Button variant="primary" className="w-full">
        Sign in to account
      </Button>
    ),
  },
  parameters: {
    docs: {
      description: {
        component:
          'Accessible hamburger menu button that opens a side panel (`Drawer`) with navigation items and automatic focus restoration.',
      },
    },
  },
}

export default meta

type Story = StoryObj<typeof HamburgerMenu>

export const Default: Story = {}

export const BottomSheet: Story = {
  args: {
    side: 'bottom',
  },
}
