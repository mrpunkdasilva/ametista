import type { Meta, StoryObj } from '@storybook/react-vite'
import { Home, Layers, Settings, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { Badge } from '../../components/badge/badge'
import { TopNavigation } from './top-navigation'

const meta: Meta<typeof TopNavigation> = {
  title: 'Sections/Navigation/TopNavigation',
  component: TopNavigation,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Accessible horizontal navigation bar (`<nav>`) with `underline`, `pill`, `minimal`, `bordered`, and `segmented` variants.',
      },
    },
  },
}

export default meta

type Story = StoryObj<typeof TopNavigation>

function TopNavDemo({
  variant = 'underline',
}: {
  variant?: 'underline' | 'pill' | 'minimal' | 'bordered' | 'segmented'
}) {
  const [active, setActive] = useState('home')
  return (
    <div className="mx-auto max-w-4xl p-6 sm:p-8">
      <TopNavigation
        variant={variant}
        items={[
          {
            id: 'home',
            label: 'Home',
            icon: <Home aria-hidden="true" className="size-4" />,
            active: active === 'home',
            onClick: () => setActive('home'),
          },
          {
            id: 'components',
            label: 'Components',
            icon: <Layers aria-hidden="true" className="size-4" />,
            active: active === 'components',
            onClick: () => setActive('components'),
          },
          {
            id: 'ai',
            label: 'AI',
            icon: <Sparkles aria-hidden="true" className="size-4" />,
            badge: <Badge>New</Badge>,
            active: active === 'ai',
            onClick: () => setActive('ai'),
          },
          {
            id: 'settings',
            label: 'Settings',
            icon: <Settings aria-hidden="true" className="size-4" />,
            active: active === 'settings',
            onClick: () => setActive('settings'),
          },
        ]}
      />
    </div>
  )
}

export const Underline: Story = { render: () => <TopNavDemo variant="underline" /> }
export const Pill: Story = { render: () => <TopNavDemo variant="pill" /> }
export const Segmented: Story = { render: () => <TopNavDemo variant="segmented" /> }
export const Bordered: Story = { render: () => <TopNavDemo variant="bordered" /> }
export const Minimal: Story = { render: () => <TopNavDemo variant="minimal" /> }
