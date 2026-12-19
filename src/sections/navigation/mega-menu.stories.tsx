import type { Meta, StoryObj } from '@storybook/react-vite'
import { Layers, Package, ShieldCheck, Sparkles } from 'lucide-react'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { MegaMenu } from './mega-menu'

const meta: Meta<typeof MegaMenu> = {
  title: 'Sections/Navigation/MegaMenu',
  component: MegaMenu,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: 'Multi-column dropdown menu with descriptions, icons, and a featured block.',
      },
    },
  },
}

export default meta

type Story = StoryObj<typeof MegaMenu>

export const Default: Story = {
  render: () => (
    <div className="mx-auto flex max-w-4xl items-center gap-4 p-6 sm:p-8">
      <MegaMenu
        label="Products"
        columns={[
          {
            title: 'Platform',
            items: [
              {
                id: 'ds',
                label: 'Design System',
                description: 'Tokens, themes, and components',
                icon: <Layers aria-hidden="true" className="size-4" />,
              },
              {
                id: 'a11y',
                label: 'WCAG Audit',
                description: '2.2 AA compliance',
                icon: <ShieldCheck aria-hidden="true" className="size-4" />,
              },
            ],
          },
          {
            title: 'Solutions',
            items: [
              {
                id: 'pharma',
                label: 'Digital Pharmacy',
                description: 'Catalog, dosage, and checkout',
                icon: <Package aria-hidden="true" className="size-4" />,
              },
              {
                id: 'ai',
                label: 'AI Assistants',
                description: 'Chat, citations, and review',
                icon: <Sparkles aria-hidden="true" className="size-4" />,
              },
            ],
          },
        ]}
        featured={
          <div className="flex h-full flex-col justify-between gap-3">
            <div>
              <Badge tone="primary">New</Badge>
              <p className="mt-2 text-sm font-bold text-am-foreground">Ametista v0.3</p>
              <p className="mt-1 text-xs text-am-muted">Over 60 production-ready components.</p>
            </div>
            <Button variant="primary" size="sm">
              Explore catalog
            </Button>
          </div>
        }
      />
    </div>
  ),
}
