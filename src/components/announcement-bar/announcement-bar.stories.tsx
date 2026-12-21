import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { AnnouncementBar } from './announcement-bar'

const meta: Meta<typeof AnnouncementBar> = {
  title: 'Components/Feedback/AnnouncementBar',
  component: AnnouncementBar,
  tags: ['autodocs'],
  args: {
    badge: 'New',
    message: 'Smart summaries and verified citations are now available across all workspaces.',
    href: '#changelog',
    actionLabel: 'Learn more',
    tone: 'primary',
    dismissible: true,
    onDismiss: fn(),
  },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Dismissible top announcement bar with a polite ARIA live region (`role="status"`) and semantic tone variants.',
      },
    },
  },
}

export default meta

type Story = StoryObj<typeof AnnouncementBar>

export const Primary: Story = {}

export const Info: Story = {
  args: {
    tone: 'info',
    badge: 'Update',
    message: 'Keyboard shortcuts have been updated for faster navigation.',
  },
}

export const Warning: Story = {
  args: {
    tone: 'warning',
    badge: 'Notice',
    message: 'Scheduled maintenance will run this Sunday from 02:00 to 03:00 UTC.',
    href: undefined,
  },
}

export const Success: Story = {
  args: {
    tone: 'success',
    badge: 'Resolved',
    message: 'All regional services are operating normally.',
    href: undefined,
  },
}
