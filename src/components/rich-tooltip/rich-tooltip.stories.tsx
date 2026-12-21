import type { Meta, StoryObj } from '@storybook/react-vite'
import { Badge } from '../badge/badge'
import { Button } from '../button/button'
import { RichTooltip } from './rich-tooltip'

const meta = {
  title: 'Components/Overlay/RichTooltip',
  component: RichTooltip,
  tags: ['autodocs'],
  args: {
    triggerLabel: 'Confidence score details',
    title: 'Grounded answer',
    description: 'Verified against 3 internal documents.',
    children: (
      <div className="flex flex-col gap-2">
        <p className="m-0 text-xs text-am-muted">
          Citations are checked for freshness before display.
        </p>
        <div className="flex items-center gap-1.5">
          <Badge tone="success">High trust</Badge>
          <Badge tone="neutral">Updated today</Badge>
        </div>
      </div>
    ),
    footer: (
      <a href="#methodology" className="font-semibold text-am-primary underline underline-offset-2">
        Read verification policy
      </a>
    ),
  },
  argTypes: {
    side: {
      control: 'inline-radio',
      options: ['top', 'bottom', 'left', 'right'],
    },
    openOnHover: { control: 'boolean' },
  },
  parameters: {
    docs: {
      description: {
        component:
          'Accessible rich tooltip and toggletip supporting structured content, interactive links/actions, Escape dismissal, and optional hover mode.',
      },
    },
  },
} satisfies Meta<typeof RichTooltip>

export default meta
type Story = StoryObj<typeof meta>

export const DefaultToggletip: Story = {}

export const CustomTrigger: Story = {
  args: {
    trigger: (
      <Button size="sm" variant="tertiary">
        View SLA details
      </Button>
    ),
    side: 'bottom',
  },
}

export const HoverEnabled: Story = {
  args: {
    openOnHover: true,
    showClose: false,
    title: 'Keyboard shortcut',
    description: undefined,
    children: <p className="m-0 text-xs">Press Cmd+K to jump to any workspace page.</p>,
    footer: undefined,
  },
}
