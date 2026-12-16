import type { Meta, StoryObj } from '@storybook/react-vite'
import { Accordion } from './accordion'

const meta = {
  title: 'Components/Data Display/Accordion',
  component: Accordion,
  tags: ['autodocs'],
  args: {
    items: [
      {
        value: 'delivery',
        title: 'What is the delivery timeframe?',
        content: 'Home delivery takes 1 to 3 business days.',
      },
      {
        value: 'returns',
        title: 'Can I exchange a product?',
        content: 'Yes, as long as it is within the expiration date and accompanied by the receipt.',
      },
    ],
  },
  parameters: {
    docs: {
      description: {
        component:
          'Base UI Accordion with ARIA headers and panels. Use `multiple` when more than one item can be expanded at the same time.',
      },
    },
  },
} satisfies Meta<typeof Accordion>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Multiple: Story = {
  args: { multiple: true, defaultValue: ['delivery', 'returns'] },
}
