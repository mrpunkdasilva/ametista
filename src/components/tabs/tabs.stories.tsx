import type { Meta, StoryObj } from '@storybook/react-vite'
import { Tabs } from './tabs'

const meta = {
  title: 'Components/Navigation/Tabs',
  component: Tabs,
  tags: ['autodocs'],
  args: {
    label: 'Product details',
    items: [
      {
        value: 'description',
        label: 'Description',
        content: 'Composition and usage instructions.',
      },
      { value: 'delivery', label: 'Delivery', content: 'Estimated time and delivery methods.' },
      { value: 'reviews', label: 'Reviews', content: 'Feedback from other customers.' },
    ],
  },
  parameters: {
    docs: {
      description: {
        component:
          'Tabs with `aria-label`, ARIA keyboard pattern (arrow keys, Home/End), and horizontally scrollable list on mobile without losing focus.',
      },
    },
  },
} satisfies Meta<typeof Tabs>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const WithDisabledItem: Story = {
  args: {
    items: [
      { value: 'description', label: 'Description', content: 'Description content.' },
      { value: 'reviews', label: 'Reviews', content: 'Coming soon.', disabled: true },
    ],
  },
}
