import type { Meta, StoryObj } from '@storybook/react-vite'
import { Badge } from './badge'

const meta = {
  title: 'Components/Data Display/Badge',
  component: Badge,
  tags: ['autodocs'],
  args: { children: 'In stock', tone: 'success' },
  parameters: {
    docs: {
      description: {
        component:
          'Short status label. Color is never the sole indicator: pair with readable text and verified contrast across all three skins.',
      },
    },
  },
} satisfies Meta<typeof Badge>

export default meta
type Story = StoryObj<typeof meta>

export const Success: Story = {}
export const Warning: Story = { args: { children: 'Low stock', tone: 'warning' } }
export const Danger: Story = { args: { children: 'Out of stock', tone: 'danger' } }
export const Neutral: Story = { args: { tone: 'neutral', appearance: 'outline' } }
export const Solid: Story = { args: { tone: 'primary', appearance: 'solid' } }
