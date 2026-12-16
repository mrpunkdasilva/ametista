import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../button/button'
import { Tooltip } from './tooltip'

const meta = {
  title: 'Components/Overlay/Tooltip',
  component: Tooltip,
  tags: ['autodocs'],
  args: {
    content: 'Copies the product link',
    children: <Button variant="secondary">Copy link</Button>,
  },
  parameters: {
    docs: {
      description: {
        component:
          'Base UI Tooltip. Content should be supplementary: the trigger control keeps its own accessible name.',
      },
    },
  },
} satisfies Meta<typeof Tooltip>

export default meta
type Story = StoryObj<typeof meta>

export const Top: Story = {}
export const Bottom: Story = { args: { side: 'bottom' } }
