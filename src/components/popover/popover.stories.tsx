import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../button/button'
import { Popover } from './popover'

const meta = {
  title: 'Components/Overlay/Popover',
  component: Popover,
  tags: ['autodocs'],
  args: {
    trigger: <Button variant="secondary">More info</Button>,
    title: 'About delivery',
    description: 'Learn how we estimate delivery times.',
    children: 'The delivery window begins once the store confirms your order.',
  },
  parameters: {
    docs: {
      description: {
        component:
          'Base UI Popover with trapped focus, Escape to close, and title/description associated with the panel.',
      },
    },
  },
} satisfies Meta<typeof Popover>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
