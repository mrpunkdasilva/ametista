import type { Meta, StoryObj } from '@storybook/react-vite'
import { Inline } from '../inline'
import { Text } from '../text'
import { Span } from '../span'
import { LandmarkFooter } from './landmark-footer.primitives'

const meta = {
  title: 'Foundation/Primitives/LandmarkFooter',
  component: LandmarkFooter,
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
          'Semantic `<footer>` landmark primitive for closing metadata, legal links, and action bars.',
      },
    },
  },
} satisfies Meta<typeof LandmarkFooter>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: (args) => (
    <LandmarkFooter {...args}>
      <Inline className="justify-between" align="center">
        <Text variant="body-small" color="muted">
          2026 Ametista Design System
        </Text>
        <Span className="text-xs text-am-muted">v0.1.0</Span>
      </Inline>
    </LandmarkFooter>
  ),
}
