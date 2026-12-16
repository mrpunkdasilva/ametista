import type { Meta, StoryObj } from '@storybook/react-vite'
import { NotificationButton } from './notification-button'

const meta: Meta<typeof NotificationButton> = {
  title: 'Components/Overlay/NotificationButton',
  component: NotificationButton,
  tags: ['autodocs'],
  args: {
    notifications: [
      {
        id: '1',
        title: 'Deployment completed',
        description: 'Version 0.2.0 has been published to production.',
        time: 'Just now',
      },
      {
        id: '2',
        title: 'New comment on PR #42',
        description: 'Claire approved the accessibility changes.',
        time: '12 min ago',
      },
      {
        id: '3',
        title: 'WCAG audit finished',
        description: 'No violations found across all 3 skins.',
        time: 'Yesterday',
        read: true,
      },
    ],
  },
  parameters: {
    docs: {
      description: {
        component:
          'Standalone notifications button with unread counter, accessible popover, and action to mark items as read.',
      },
    },
  },
}

export default meta

type Story = StoryObj<typeof NotificationButton>

export const Default: Story = {}

export const Empty: Story = {
  args: {
    notifications: [],
  },
}
