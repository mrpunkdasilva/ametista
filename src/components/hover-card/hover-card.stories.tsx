import type { Meta, StoryObj } from '@storybook/react-vite'
import { Avatar } from '../avatar/avatar'
import { Badge } from '../badge/badge'
import { Link } from '../link/link'
import { HoverCard } from './hover-card'

const meta = {
  title: 'Components/Overlay/HoverCard',
  component: HoverCard,
  tags: ['autodocs'],
  args: {
    title: 'Ana Silva',
    description: '@anasilva · Staff UI Engineer',
    trigger: <Link href="#anasilva">@anasilva</Link>,
    children: (
      <div className="flex flex-col gap-2">
        <p className="text-xs text-am-muted">
          Maintains the Ametista design tokens, accessibility test suite, and motion primitives.
        </p>
        <div className="flex items-center gap-2">
          <Badge tone="primary">WCAG 2.2 AA</Badge>
          <Badge tone="success">Maintainer</Badge>
        </div>
      </div>
    ),
  },
  parameters: {
    docs: {
      description: {
        component:
          'Accessible preview card triggered on pointer hover and keyboard focus. Supports Escape dismissal and safe-polygon pointer tolerance.',
      },
    },
  },
} satisfies Meta<typeof HoverCard>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithProfileHeader: Story = {
  args: {
    title: undefined,
    description: undefined,
    ariaLabel: 'Profile summary for Ana Silva',
    trigger: (
      <button
        type="button"
        className="inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-am-md border border-am-border bg-am-surface px-3 py-1.5 text-sm font-medium text-am-foreground hover:bg-am-surface-muted"
      >
        <Avatar alt="Ana Silva" size="sm" />
        <span>Ana Silva</span>
      </button>
    ),
    children: (
      <div className="flex items-start gap-3">
        <Avatar alt="Ana Silva" size="md" />
        <div className="flex flex-col gap-1">
          <p className="text-sm font-semibold text-am-foreground">Ana Silva</p>
          <p className="text-xs text-am-muted">
            Design Systems Lead at Opala. Focused on multi-skin architecture and zero-CLS
            interfaces.
          </p>
        </div>
      </div>
    ),
  },
}

export const OpenTop: Story = {
  args: {
    side: 'top',
    defaultOpen: true,
  },
}
