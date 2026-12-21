import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Badge } from '../badge/badge'
import { MarqueeTicker } from './marquee-ticker'

const sampleItems = [
  <span key="uptime" className="inline-flex items-center gap-2 text-xs font-medium">
    <Badge tone="success">Operational</Badge>
    <span>Core API 99.98% uptime</span>
  </span>,
  <span key="latency" className="inline-flex items-center gap-2 text-xs font-medium">
    <Badge tone="primary">P95</Badge>
    <span>142 ms global latency</span>
  </span>,
  <span key="release" className="inline-flex items-center gap-2 text-xs font-medium">
    <Badge tone="neutral">v2.4</Badge>
    <span>Zero-CLS streaming enabled</span>
  </span>,
  <a
    key="status"
    href="#status-page"
    className="text-xs font-semibold text-am-primary underline-offset-4 hover:underline"
  >
    View full status page
  </a>,
]

const meta = {
  title: 'Components/Data Display/MarqueeTicker',
  component: MarqueeTicker,
  tags: ['autodocs'],
  args: {
    ariaLabel: 'Live platform status ticker',
    items: sampleItems,
    direction: 'left',
    speed: 'normal',
    gap: 'md',
    pauseOnHover: true,
    pauseOnFocus: true,
    showControls: true,
    fadeEdges: true,
    onPausedChange: fn(),
  },
  argTypes: {
    direction: {
      control: 'select',
      options: ['left', 'right'],
    },
    speed: {
      control: 'select',
      options: ['slow', 'normal', 'fast'],
    },
    gap: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          'Reduced-motion-respecting horizontal ticker with GPU-composited `translate3d` scrolling, WCAG 2.2.2 pause/play controls, pause-on-hover/focus, and `inert` + `aria-hidden` duplicate track to prevent screen reader or keyboard duplication.',
      },
    },
  },
} satisfies Meta<typeof MarqueeTicker>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const RightSlow: Story = {
  args: {
    direction: 'right',
    speed: 'slow',
  },
}

export const InitiallyPaused: Story = {
  args: {
    defaultPaused: true,
  },
}
