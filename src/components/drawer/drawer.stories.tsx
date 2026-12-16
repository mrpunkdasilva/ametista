import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../button/button'
import { Drawer } from './drawer'

const meta = {
  title: 'Components/Overlay/Drawer',
  component: Drawer,
  tags: ['autodocs'],
  args: {
    title: 'Filters',
    description: 'Adjust catalog filters.',
    trigger: <Button variant="secondary">Open filters</Button>,
    children: (
      <p className="text-sm text-am-muted">
        Panel content. On mobile it slides from the bottom; on desktop, from the right.
      </p>
    ),
    footer: <Button>Apply filters</Button>,
  },
  parameters: {
    docs: {
      description: {
        component:
          'Side/bottom panel sharing the same accessibility contract as Dialog: backdrop, trapped focus, Escape to close, and restored focus.',
      },
    },
  },
} satisfies Meta<typeof Drawer>

export default meta
type Story = StoryObj<typeof meta>

export const BottomMobile: Story = { args: { side: 'bottom' } }
export const RightDesktop: Story = { args: { side: 'right' } }
