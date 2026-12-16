import type { Meta, StoryObj } from '@storybook/react-vite'
import { DescriptionList } from '../description-list'
import { DescriptionTerm } from '../description-term'
import { DescriptionDetails } from './description-details.primitives'

const meta = {
  title: 'Foundation/Primitives/DescriptionDetails',
  component: DescriptionDetails,
  tags: ['autodocs'],
  args: {
    children: 'Active subscription',
    className: 'text-sm text-am-foreground',
  },
  parameters: {
    docs: {
      description: {
        component:
          'Semantic `<dd>` primitive for description list values, always used inside a `DescriptionList`.',
      },
    },
  },
} satisfies Meta<typeof DescriptionDetails>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: (args) => (
    <DescriptionList className="grid grid-cols-[120px_1fr] gap-2">
      <DescriptionTerm className="text-sm font-medium text-am-muted">Status</DescriptionTerm>
      <DescriptionDetails {...args} />
    </DescriptionList>
  ),
}
