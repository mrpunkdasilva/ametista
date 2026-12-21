import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { fn } from 'storybook/test'
import { Collapsible } from './collapsible'

const meta = {
  title: 'Components/Data Display/Collapsible',
  component: Collapsible,
  tags: ['autodocs'],
  args: {
    title: 'Advanced deployment settings',
    description: 'Configure caching headers and edge fallback behavior.',
    children:
      'Responses are cached at the edge for 60 seconds and revalidated in the background on incoming traffic.',
    onOpenChange: fn(),
  },
  parameters: {
    docs: {
      description: {
        component:
          'Smooth accessible disclosure panel built on Base UI Collapsible primitives (`aria-expanded`, `aria-controls`, reduced-motion support, and declarative or compound composition).',
      },
    },
  },
} satisfies Meta<typeof Collapsible>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const DefaultOpen: Story = {
  args: {
    defaultOpen: true,
    variant: 'surface',
  },
}

export const GhostVariant: Story = {
  args: {
    variant: 'ghost',
    title: 'View grounded sources (3)',
    description: undefined,
    children: '1. Product Architecture Guide · 2. WCAG 2.2 AA Checklist · 3. Web Vitals Playbook',
  },
}

function ControlledDemo() {
  const [open, setOpen] = useState(false)

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2 text-xs text-am-muted">
        <span>Current state:</span>
        <strong className="text-am-foreground">{open ? 'Expanded' : 'Collapsed'}</strong>
      </div>
      <Collapsible title="Controlled disclosure panel" open={open} onOpenChange={setOpen}>
        <p className="m-0">
          State is managed externally via <code>open</code> and <code>onOpenChange</code>.
        </p>
      </Collapsible>
    </div>
  )
}

export const Controlled: Story = {
  render: () => <ControlledDemo />,
}
