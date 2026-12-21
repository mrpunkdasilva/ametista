import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { ExpandableText } from './expandable-text'

const sampleText =
  'Ametista is a design system focused on semantic HTML, keyboard-first accessibility, and predictable visual stability across all skins. Components adapt seamlessly between compact administrative dashboards and spacious editorial layouts while preserving clear focus indicators and sufficient color contrast.'

const meta = {
  title: 'Components/Data Display/ExpandableText',
  component: ExpandableText,
  tags: ['autodocs'],
  args: {
    text: sampleText,
    lines: 2,
    readMoreLabel: 'Read more',
    readLessLabel: 'Read less',
    onExpandedChange: fn(),
  },
  parameters: {
    docs: {
      description: {
        component:
          'Truncated text block with an accessible Read more / Read less toggle wired with `aria-expanded` and `aria-controls`.',
      },
    },
  },
} satisfies Meta<typeof ExpandableText>

export default meta
type Story = StoryObj<typeof meta>

export const LineClamped: Story = {}

export const CharacterTruncated: Story = {
  args: {
    maxChars: 110,
  },
}

export const DefaultExpanded: Story = {
  args: {
    defaultExpanded: true,
    maxChars: 110,
  },
}
