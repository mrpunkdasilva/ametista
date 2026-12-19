import type { Meta, StoryObj } from '@storybook/react-vite'
import { SearchIcon, TrashIcon } from '../icon'
import { IconButton } from './icon-button'

const meta = {
  title: 'Components/Actions/IconButton',
  component: IconButton,
  tags: ['autodocs'],
  args: { label: 'Search', icon: <SearchIcon aria-hidden="true" className="size-5" /> },
  parameters: {
    docs: {
      description: {
        component:
          'Icon-only button. `label` is required and maps to `aria-label` and `title`; never rely solely on the icon to convey the action.',
      },
    },
  },
} satisfies Meta<typeof IconButton>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Danger: Story = {
  args: {
    label: 'Delete item',
    variant: 'danger',
    icon: <TrashIcon aria-hidden="true" className="size-5" />,
  },
}
export const Disabled: Story = { args: { disabled: true } }
