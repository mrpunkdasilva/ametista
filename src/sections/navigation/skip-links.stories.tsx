import type { Meta, StoryObj } from '@storybook/react-vite'
import { SkipLinks } from './skip-links'

const meta: Meta<typeof SkipLinks> = {
  title: 'Sections/Navigation/SkipLinks',
  component: SkipLinks,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: 'WCAG 2.2 quick skip links revealed during keyboard navigation.',
      },
    },
  },
}

export default meta

type Story = StoryObj<typeof SkipLinks>

export const Default: Story = {
  render: () => (
    <div className="mx-auto max-w-2xl space-y-3 p-6 sm:p-8">
      <SkipLinks alwaysVisible />
      <p className="text-xs text-am-muted">
        By default, `SkipLinks` is visually hidden (`sr-only`) and appears when pressing Tab.
      </p>
    </div>
  ),
}
