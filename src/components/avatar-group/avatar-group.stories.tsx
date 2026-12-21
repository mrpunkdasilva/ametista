import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { AvatarGroup } from './avatar-group'

const sampleItems = [
  { id: '1', alt: 'Ana Silva', initials: 'AS' },
  { id: '2', alt: 'Bruno Costa', initials: 'BC' },
  { id: '3', alt: 'Carla Dias', initials: 'CD' },
  { id: '4', alt: 'Diego Lima', initials: 'DL' },
  { id: '5', alt: 'Elena Souza', initials: 'ES' },
  { id: '6', alt: 'Felipe Rocha', initials: 'FR' },
]

const meta = {
  title: 'Components/Data Display/AvatarGroup',
  component: AvatarGroup,
  tags: ['autodocs'],
  args: {
    items: sampleItems,
    max: 4,
    size: 'md',
    label: 'Team members',
  },
  parameters: {
    docs: {
      description: {
        component:
          'Stacked user avatar group with overflow count indicator and optional interactive overflow trigger.',
      },
    },
  },
} satisfies Meta<typeof AvatarGroup>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Small: Story = {
  args: {
    size: 'sm',
    max: 3,
  },
}

export const Large: Story = {
  args: {
    size: 'lg',
    max: 4,
  },
}

export const InteractiveOverflow: Story = {
  args: {
    max: 3,
    onOverflowClick: fn(),
  },
}
