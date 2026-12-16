import type { Meta, StoryObj } from '@storybook/react-vite'
import { Heading } from '../heading'
import { Inline } from '../inline'
import { Span } from '../span'
import { LandmarkHeader } from './landmark-header.primitives'

const meta = {
  title: 'Foundation/Primitives/LandmarkHeader',
  component: LandmarkHeader,
  tags: ['autodocs'],
  args: {
    padding: 4,
    background: 'surface',
    radius: 'md',
    border: true,
  },
  parameters: {
    docs: {
      description: {
        component:
          'Semantic `<header>` landmark primitive for introductory page headers, section bars, and toolbars.',
      },
    },
  },
} satisfies Meta<typeof LandmarkHeader>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: (args) => (
    <LandmarkHeader {...args}>
      <Inline className="justify-between" align="center">
        <Heading level={3}>Workspace overview</Heading>
        <Span className="text-xs font-medium text-am-muted">Updated today</Span>
      </Inline>
    </LandmarkHeader>
  ),
}
