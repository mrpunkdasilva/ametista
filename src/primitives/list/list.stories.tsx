import type { Meta, StoryObj } from '@storybook/react-vite'
import { ListItem } from '../list-item'
import { List } from './list.primitives'

const meta = {
  title: 'Foundation/Primitives/List',
  component: List,
  tags: ['autodocs'],
  args: {
    padding: 4,
    background: 'surface',
    radius: 'md',
    border: true,
    className: 'flex list-disc flex-col gap-1.5 pl-8 text-sm text-am-foreground',
  },
  parameters: {
    docs: {
      description: {
        component: 'Semantic `<ul>` primitive for unordered lists.',
      },
    },
  },
} satisfies Meta<typeof List>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: (args) => (
    <List {...args}>
      <ListItem>Accessible semantic markup</ListItem>
      <ListItem>Token-driven surface props</ListItem>
      <ListItem>Composable with ListItem</ListItem>
    </List>
  ),
}
