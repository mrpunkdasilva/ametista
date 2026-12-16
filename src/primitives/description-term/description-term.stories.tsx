import type { Meta, StoryObj } from '@storybook/react-vite'
import { DescriptionDetails } from '../description-details'
import { DescriptionList } from '../description-list'
import { DescriptionTerm } from './description-term.primitives'

const meta = {
  title: 'Foundation/Primitives/DescriptionTerm',
  component: DescriptionTerm,
  tags: ['autodocs'],
  args: {
    children: 'Environment',
    className: 'text-sm font-medium text-am-muted',
  },
  parameters: {
    docs: {
      description: {
        component:
          'Semantic `<dt>` primitive for description list terms, paired with `DescriptionDetails` inside `DescriptionList`.',
      },
    },
  },
} satisfies Meta<typeof DescriptionTerm>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: (args) => (
    <DescriptionList className="grid grid-cols-[120px_1fr] gap-2">
      <DescriptionTerm {...args} />
      <DescriptionDetails className="text-sm text-am-foreground">Production</DescriptionDetails>
    </DescriptionList>
  ),
}
