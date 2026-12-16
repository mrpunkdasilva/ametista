import type { Meta, StoryObj } from '@storybook/react-vite'
import { List } from '../list'
import { ListItem } from './list-item.primitives'

const meta = {
  title: 'Foundation/Primitives/ListItem',
  component: ListItem,
  tags: ['autodocs'],
  args: {
    padding: 3,
    background: 'muted',
    radius: 'sm',
    children: 'Standalone list item surface',
  },
  parameters: {
    docs: {
      description: {
        component: 'Semantic `<li>` primitive for items inside `List` or `OrderedList`.',
      },
    },
  },
} satisfies Meta<typeof ListItem>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: (args) => (
    <List className="flex flex-col gap-2 text-sm text-am-foreground">
      <ListItem {...args} />
      <ListItem padding={3} background="surface" radius="sm" border>
        Second list item
      </ListItem>
    </List>
  ),
}
