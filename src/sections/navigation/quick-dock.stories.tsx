import type { Meta, StoryObj } from '@storybook/react-vite'
import { Compass, Home, Settings, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { Badge } from '../../components/badge/badge'
import { QuickDock } from './quick-dock'

const meta: Meta<typeof QuickDock> = {
  title: 'Sections/Navigation/QuickDock',
  component: QuickDock,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: 'Floating pill dock with icon shortcuts, badges, and active indicator.',
      },
    },
  },
}

export default meta

type Story = StoryObj<typeof QuickDock>

function QuickDockDemo() {
  const [active, setActive] = useState('home')
  return (
    <div className="mx-auto flex max-w-2xl justify-center p-6 sm:p-8">
      <QuickDock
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
            id: 'ai',
            label: 'Assistant',
            icon: <Sparkles aria-hidden="true" className="size-5" />,
            badge: <Badge>1</Badge>,
            active: active === 'ai',
            onClick: () => setActive('ai'),
          },
          {
            id: 'settings',
            label: 'Settings',
            icon: <Settings aria-hidden="true" className="size-5" />,
            active: active === 'settings',
            onClick: () => setActive('settings'),
          },
        ]}
      />
    </div>
  )
}

export const Default: Story = { render: () => <QuickDockDemo /> }
