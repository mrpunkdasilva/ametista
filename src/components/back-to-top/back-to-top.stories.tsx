import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { BackToTop } from './back-to-top'

const meta = {
  title: 'Components/Navigation/BackToTop',
  component: BackToTop,
  tags: ['autodocs'],
  args: {
    alwaysVisible: true,
    placement: 'inline',
    variant: 'primary',
    label: 'Back to top',
    onBackToTop: fn(),
  },
  parameters: {
    docs: {
      description: {
        component:
          'Accessible scroll-to-top trigger that respects prefers-reduced-motion, supports custom scroll containers, and meets 44x44px minimum touch target guidelines.',
      },
    },
  },
} satisfies Meta<typeof BackToTop>

export default meta
type Story = StoryObj<typeof meta>

export const IconOnly: Story = {}

export const WithLabel: Story = {
  args: {
    showLabel: true,
  },
}

export const SecondarySurface: Story = {
  args: {
    variant: 'surface',
    showLabel: true,
  },
}
