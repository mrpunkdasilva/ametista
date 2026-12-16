import type { Meta, StoryObj } from '@storybook/react-vite'
import { ListItem } from '../list-item'
import { OrderedList } from './ordered-list.primitives'

const meta = {
  title: 'Foundation/Primitives/OrderedList',
  component: OrderedList,
  tags: ['autodocs'],
  args: {
    padding: 4,
    background: 'surface',
    radius: 'md',
    border: true,
    className: 'flex list-decimal flex-col gap-1.5 pl-8 text-sm text-am-foreground',
  },
  parameters: {
    docs: {
      description: {
        component: 'Semantic `<ol>` primitive for sequential or numbered steps.',
      },
    },
  },
} satisfies Meta<typeof OrderedList>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: (args) => (
    <OrderedList {...args}>
      <ListItem>Select a primitive</ListItem>
      <ListItem>Compose components</ListItem>
      <ListItem>Assemble sections and pages</ListItem>
    </OrderedList>
  ),
}
