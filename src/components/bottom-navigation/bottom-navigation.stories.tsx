import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { BellIcon, HomeIcon, SearchIcon, UserIcon } from '../icon'
import { BottomNavigation } from './bottom-navigation'

const sampleItems = [
  { id: 'home', label: 'Home', icon: <HomeIcon className="size-5" /> },
  { id: 'search', label: 'Search', icon: <SearchIcon className="size-5" /> },
  { id: 'alerts', label: 'Alerts', icon: <BellIcon className="size-5" />, badge: 3 },
  { id: 'profile', label: 'Profile', icon: <UserIcon className="size-5" /> },
]

const meta = {
  title: 'Components/Navigation/BottomNavigation',
  component: BottomNavigation,
  tags: ['autodocs'],
  args: {
    items: sampleItems,
    defaultActiveId: 'home',
    position: 'static',
    showLabels: true,
    onValueChange: fn(),
  },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Mobile-friendly bottom navigation bar with aria-current="page", safe-area support, and 48px+ touch targets.',
      },
    },
  },
} satisfies Meta<typeof BottomNavigation>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithLinks: Story = {
  args: {
    activeId: 'search',
    items: [
      { id: 'home', label: 'Home', href: '#home', icon: <HomeIcon className="size-5" /> },
      { id: 'search', label: 'Search', href: '#search', icon: <SearchIcon className="size-5" /> },
      {
        id: 'alerts',
        label: 'Alerts',
        href: '#alerts',
        icon: <BellIcon className="size-5" />,
        badge: '9+',
      },
      { id: 'profile', label: 'Profile', href: '#profile', icon: <UserIcon className="size-5" /> },
    ],
  },
}

export const IconOnly: Story = {
  args: {
    showLabels: false,
  },
}
