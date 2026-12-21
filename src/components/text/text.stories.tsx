import type { Meta, StoryObj } from '@storybook/react-vite'
import { Text } from './text'

const meta = {
  title: 'Components/Typography/Text',
  component: Text,
  tags: ['autodocs'],
  args: {
    children: 'Accessible typography powered by Ametista semantic tokens.',
    variant: 'body',
    tone: 'default',
  },
  parameters: {
    docs: {
      description: {
        component:
          'Polymorphic typographic text component with Ametista scale variants, semantic `--am-*` token tones, tabular numerals, and truncation helpers.',
      },
    },
  },
} satisfies Meta<typeof Text>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const ScaleAndTones: Story = {
  render: () => (
    <div className="flex max-w-xl flex-col gap-3">
      <Text as="p" variant="overline" tone="muted">
        Typographic scale
      </Text>
      <Text as="h1" variant="display">
        Display heading
      </Text>
      <Text as="h2" variant="h2">
        Section title (h2)
      </Text>
      <Text variant="lead" tone="muted">
        Lead paragraph supporting scannable hierarchy without breaking heading order.
      </Text>
      <Text variant="body">Standard body copy using `--am-color-foreground`.</Text>
      <Text variant="body-sm" tone="primary">
        Primary accent text token.
      </Text>
      <Text variant="body-sm" tone="success">
        Success status text token.
      </Text>
      <Text variant="body-sm" tone="warning">
        Warning status text token.
      </Text>
      <Text variant="body-sm" tone="danger">
        Danger status text token.
      </Text>
      <Text as="code" variant="code" tone="secondary">
        npx vitest run src/components/text
      </Text>
    </div>
  ),
}

export const PolymorphicElements: Story = {
  render: () => (
    <div className="flex flex-col gap-2">
      <Text as="label" htmlFor="demo-time" variant="body-sm" weight="semibold">
        Label element rendered via Text
      </Text>
      <Text as="time" dateTime="2026-12-19T14:30" variant="caption" tone="muted" tabularNums>
        2026-12-19 · 14:30 UTC
      </Text>
    </div>
  ),
}
