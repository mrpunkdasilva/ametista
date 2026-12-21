import type { Meta, StoryObj } from '@storybook/react-vite'
import { CountdownTimer } from './countdown-timer'

const meta = {
  title: 'Components/Data Display/CountdownTimer',
  component: CountdownTimer,
  tags: ['autodocs'],
  args: {
    durationSeconds: 3725,
    label: 'Session expires in',
  },
  parameters: {
    docs: {
      description: {
        component:
          'Accessible countdown timer with semantic `<time>` markup, tabular numeric figures to prevent layout shift, non-color status badges, and polite milestone announcements.',
      },
    },
  },
} satisfies Meta<typeof CountdownTimer>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithControls: Story = {
  args: {
    durationSeconds: 180,
    label: 'Verification code validity',
    showControls: true,
    variant: 'card',
  },
}

export const UrgentThreshold: Story = {
  args: {
    durationSeconds: 42,
    urgentThresholdSeconds: 60,
    label: 'Checkout reservation',
  },
}

export const MultiDayTarget: Story = {
  args: {
    durationSeconds: 185400,
    showDays: true,
    label: 'Launch countdown',
    size: 'lg',
  },
}

export const CompactInline: Story = {
  args: {
    durationSeconds: 95,
    variant: 'compact',
    size: 'sm',
    label: 'Resend code in',
  },
}
