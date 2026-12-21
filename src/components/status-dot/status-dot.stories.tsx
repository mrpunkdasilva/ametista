import type { Meta, StoryObj } from '@storybook/react-vite'
import { StatusDot } from './status-dot'

const meta: Meta<typeof StatusDot> = {
  title: 'Components/Data Display/StatusDot',
  component: StatusDot,
  tags: ['autodocs'],
  args: {
    status: 'online',
    label: 'All systems operational',
    pulse: true,
  },
  parameters: {
    docs: {
      description: {
        component:
          'Accessible live/health status indicator pairing a color-coded dot with a visible text label and optional polite live-region semantics.',
      },
    },
  },
}

export default meta

type Story = StoryObj<typeof StatusDot>

export const Online: Story = {}

export const Degraded: Story = {
  args: {
    status: 'degraded',
    label: 'Degraded performance',
    pulse: false,
  },
}

export const Offline: Story = {
  args: {
    status: 'offline',
    label: 'Service unavailable',
    pulse: false,
  },
}

export const Busy: Story = {
  args: {
    status: 'busy',
    label: 'Syncing index',
    pulse: true,
    appearance: 'pill',
  },
}

export const Idle: Story = {
  args: {
    status: 'idle',
    label: 'Idle',
    pulse: false,
    appearance: 'pill',
  },
}
