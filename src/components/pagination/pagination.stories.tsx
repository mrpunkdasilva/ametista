import type { Meta, StoryObj } from '@storybook/react-vite'
import { Pagination } from './pagination'

const meta = {
  title: 'Components/Navigation/Pagination',
  component: Pagination,
  tags: ['autodocs'],
  args: { totalPages: 8 },
  parameters: {
    docs: {
      description: {
        component:
          'Navigation with a labeled `nav`, current page indicated by `aria-current`, and a text indicator on mobile where the numeric list is hidden.',
      },
    },
  },
} satisfies Meta<typeof Pagination>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const LastPage: Story = { args: { defaultPage: 8 } }
