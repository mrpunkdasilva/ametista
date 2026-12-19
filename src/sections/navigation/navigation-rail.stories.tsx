import type { Meta, StoryObj } from '@storybook/react-vite'
import { BookOpen, FolderKanban, Home, Settings } from 'lucide-react'
import { useState } from 'react'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Logo } from '../logos/logo'
import { NavigationRail } from './navigation-rail'

const meta: Meta<typeof NavigationRail> = {
  title: 'Sections/Navigation/NavigationRail',
  component: NavigationRail,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: 'Compact vertical icon rail for SaaS applications and workspaces.',
      },
    },
  },
}

export default meta

type Story = StoryObj<typeof NavigationRail>

function NavigationRailDemo() {
  const [active, setActive] = useState('home')
  return (
    <div className="mx-auto flex h-96 max-w-xl overflow-hidden rounded-am-lg border border-am-border bg-am-surface shadow-am-sm m-6 sm:m-8">
      <NavigationRail
        header={<Logo name="Ametista" variant="mark" size="sm" />}
        items={[
          {
            id: 'home',
            label: 'Home',
            icon: <Home aria-hidden="true" className="size-5" />,
            active: active === 'home',
            onClick: () => setActive('home'),
          },
          {
            id: 'projects',
            label: 'Projects',
            icon: <FolderKanban aria-hidden="true" className="size-5" />,
            active: active === 'projects',
            onClick: () => setActive('projects'),
          },
          {
            id: 'docs',
            label: 'Guides',
            icon: <BookOpen aria-hidden="true" className="size-5" />,
            badge: <Badge>2</Badge>,
            active: active === 'docs',
            onClick: () => setActive('docs'),
          },
        ]}
        footer={
          <Button variant="tertiary" size="sm" aria-label="Settings">
            <Settings aria-hidden="true" className="size-4" />
          </Button>
        }
      />
      <div className="flex-1 bg-am-surface-muted p-6 text-sm text-am-muted">
        Selected area: <strong className="text-am-foreground">{active}</strong>
      </div>
    </div>
  )
}

export const Default: Story = { render: () => <NavigationRailDemo /> }
