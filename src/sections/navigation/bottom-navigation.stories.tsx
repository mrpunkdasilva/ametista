import type { Meta, StoryObj } from '@storybook/react-vite'
import { Compass, Home, Search, User } from 'lucide-react'
import { useState } from 'react'
import { Badge } from '../../components/badge/badge'
import { BottomNavigation } from './bottom-navigation'

const meta: Meta<typeof BottomNavigation> = {
  title: 'Sections/Navigation/BottomNavigation',
  component: BottomNavigation,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Mobile-first bottom navigation bar with `default`, `floating`, and `minimal` variants, plus label visibility control (`always` or `active`).',
      },
    },
  },
}

export default meta

type Story = StoryObj<typeof BottomNavigation>

function BottomNavDemo({
  variant = 'default',
  showLabels = 'always',
}: {
  variant?: 'default' | 'floating' | 'minimal'
  showLabels?: 'always' | 'active'
}) {
  const [active, setActive] = useState('home')
  return (
    <div className="mx-auto max-w-2xl p-6 sm:p-8">
      <BottomNavigation
        variant={variant}
        showLabels={showLabels}
        items={[
          {
            id: 'home',
            label: 'Home',
            icon: <Home aria-hidden="true" className="size-5" />,
            active: active === 'home',
            onClick: () => setActive('home'),
          },
          {
            id: 'explore',
            label: 'Explore',
            icon: <Compass aria-hidden="true" className="size-5" />,
            active: active === 'explore',
            onClick: () => setActive('explore'),
          },
          {
            id: 'search',
            label: 'Search',
            icon: <Search aria-hidden="true" className="size-5" />,
            active: active === 'search',
            onClick: () => setActive('search'),
          },
          {
            id: 'profile',
            label: 'Profile',
            icon: <User aria-hidden="true" className="size-5" />,
            badge: <Badge>2</Badge>,
            active: active === 'profile',
            onClick: () => setActive('profile'),
          },
        ]}
      />
    </div>
  )
}

export const Default: Story = { render: () => <BottomNavDemo variant="default" /> }
export const FloatingDock: Story = { render: () => <BottomNavDemo variant="floating" /> }
export const ActiveLabelOnly: Story = {
  render: () => <BottomNavDemo variant="floating" showLabels="active" />,
}
