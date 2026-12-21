import type { Meta, StoryObj } from '@storybook/react-vite'
import { SkipLink } from './skip-link'

const meta = {
  title: 'Components/Navigation/SkipLink',
  component: SkipLink,
  tags: ['autodocs'],
  args: {
    targetId: 'main-content',
    label: 'Skip to main content',
  },
  parameters: {
    docs: {
      description: {
        component:
          'WCAG 2.2 AA skip link hidden with `sr-only` until focused with Tab. Uses fixed positioning on focus for zero layout shift.',
      },
    },
  },
  render: (args) => (
    <div className="relative flex flex-col gap-4 rounded-am-lg border border-am-border bg-am-surface p-6">
      <SkipLink {...args} />
      <p className="text-sm text-am-muted">
        Click inside this preview and press{' '}
        <kbd className="rounded bg-am-surface-muted px-1.5 py-0.5 text-xs">Tab</kbd> to reveal the
        skip link.
      </p>
      <nav
        aria-label="Sample header navigation"
        className="flex gap-4 border-b border-am-border pb-3 text-sm"
      >
        <a href="#home" className="text-am-primary underline">
          Home
        </a>
        <a href="#docs" className="text-am-primary underline">
          Docs
        </a>
      </nav>
      <main
        id={args.targetId ?? 'main-content'}
        className="rounded-am-md bg-am-surface-muted p-4 text-sm text-am-foreground"
      >
        Main content landmark target
      </main>
    </div>
  ),
} satisfies Meta<typeof SkipLink>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const CustomTarget: Story = {
  args: {
    targetId: 'article-body',
    label: 'Jump directly to article',
  },
}
