import type { Meta, StoryObj } from '@storybook/react-vite'
import { Box } from '../box'
import { DescriptionDetails } from '../description-details'
import { DescriptionTerm } from '../description-term'
import { DescriptionList } from './description-list.primitives'

const meta = {
  title: 'Foundation/Primitives/DescriptionList',
  component: DescriptionList,
  tags: ['autodocs'],
  args: {
    padding: 4,
    background: 'surface',
    radius: 'md',
    border: true,
    className: 'grid gap-3 sm:grid-cols-2',
  },
  parameters: {
    docs: {
      description: {
        component:
          'Semantic `<dl>` primitive for structured term-description pairs such as metadata or order details.',
      },
    },
  },
} satisfies Meta<typeof DescriptionList>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: (args) => (
    <DescriptionList {...args}>
      <Box>
        <DescriptionTerm className="text-xs font-medium text-am-muted">Plan</DescriptionTerm>
        <DescriptionDetails className="text-sm font-semibold text-am-foreground">
          Ametista Pro
        </DescriptionDetails>
      </Box>
      <Box>
        <DescriptionTerm className="text-xs font-medium text-am-muted">
          Billing cycle
        </DescriptionTerm>
        <DescriptionDetails className="text-sm font-semibold text-am-foreground">
          Monthly
        </DescriptionDetails>
      </Box>
    </DescriptionList>
  ),
}
