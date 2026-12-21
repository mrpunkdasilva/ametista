import type { Meta, StoryObj } from '@storybook/react-vite'
import { Heading } from './heading'

const meta = {
  title: 'Components/Typography/Heading',
  component: Heading,
  tags: ['autodocs'],
  args: {
    as: 'h2',
    color: 'foreground',
    children: 'Accessible heading scale',
  },
  parameters: {
    docs: {
      description: {
        component:
          'Polymorphic semantic heading (`h1`–`h6`) with an independent typographic scale so visual size never compromises document outline hierarchy.',
      },
    },
  },
} satisfies Meta<typeof Heading>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const TypographicScale: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      <Heading as="h1" size="display">
        Display — Hero Headline
      </Heading>
      <Heading as="h1" size="2xl">
        2XL — Page Title (h1)
      </Heading>
      <Heading as="h2" size="xl">
        XL — Section Title (h2)
      </Heading>
      <Heading as="h3" size="lg">
        LG — Subsection Title (h3)
      </Heading>
      <Heading as="h4" size="md">
        MD — Card Heading (h4)
      </Heading>
      <Heading as="h5" size="sm">
        SM — Group Label (h5)
      </Heading>
      <Heading as="h6" size="xs" color="muted">
        XS — Eyebrow Heading (h6)
      </Heading>
    </div>
  ),
}

export const DecoupledLevelAndSize: Story = {
  args: {
    as: 'h2',
    size: 'display',
    color: 'primary',
    balance: true,
    children: 'Semantic h2 styled at display scale',
  },
}
