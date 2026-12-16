import type { Meta, StoryObj } from '@storybook/react-vite'
import { Link } from '../../components/link'
import { List } from '../list'
import { ListItem } from '../list-item'
import { Nav } from './nav.primitives'

const meta = {
  title: 'Foundation/Primitives/Nav',
  component: Nav,
  tags: ['autodocs'],
  args: {
    'aria-label': 'Primary navigation',
    padding: 3,
    background: 'surface',
    radius: 'md',
    border: true,
  },
  parameters: {
    docs: {
      description: {
        component: 'Semantic `<nav>` landmark primitive for navigation links and menus.',
      },
    },
  },
} satisfies Meta<typeof Nav>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: (args) => (
    <Nav {...args}>
      <List className="flex flex-wrap items-center gap-4 text-sm">
        <ListItem>
          <Link href="#overview">Overview</Link>
        </ListItem>
        <ListItem>
          <Link href="#components">Components</Link>
        </ListItem>
        <ListItem>
          <Link href="#tokens">Tokens</Link>
        </ListItem>
      </List>
    </Nav>
  ),
}
