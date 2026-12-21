import type { Meta, StoryObj } from '@storybook/react-vite'
import { HighlightText } from './highlight-text'

const meta = {
  title: 'Components/Data Display/HighlightText',
  component: HighlightText,
  tags: ['autodocs'],
  args: {
    text: 'Ametista provides accessible WCAG 2.2 AA components with design tokens.',
    query: 'accessible',
    variant: 'warning',
    caseSensitive: false,
    wholeWord: false,
  },
  parameters: {
    docs: {
      description: {
        component:
          'Search query substring highlighter using semantic `<mark>` elements, regex-safe escaping, and high-contrast token styling.',
      },
    },
  },
} satisfies Meta<typeof HighlightText>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const MultipleTerms: Story = {
  args: {
    text: 'Build fast interfaces with TypeScript, React 19, and Tailwind CSS tokens.',
    query: ['TypeScript', 'React 19', 'tokens'],
    variant: 'primary',
  },
}

export const WholeWordOnly: Story = {
  args: {
    text: 'Form validation formats the input before formatting the output.',
    query: 'form',
    wholeWord: true,
    variant: 'subtle',
  },
}
