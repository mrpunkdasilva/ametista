import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { CodeBlock } from './code-block'

const tsxSample = `import { Button, Stack } from '@opalacorp/ametista'

export function ActionBar() {
  return (
    <Stack direction="row" gap={3}>
      <Button variant="primary">Save changes</Button>
      <Button variant="secondary">Cancel</Button>
    </Stack>
  )
}`

const meta = {
  title: 'Components/Data Display/CodeBlock',
  component: CodeBlock,
  tags: ['autodocs'],
  args: {
    code: tsxSample,
    language: 'tsx',
    filename: 'src/components/action-bar.tsx',
    showLineNumbers: true,
    onCopy: fn(),
  },
  parameters: {
    docs: {
      description: {
        component:
          'Accessible syntax/code display block with keyboard-scrollable code region, optional line numbers and line highlighting, and zero-CLS copy feedback announced via a live status region.',
      },
    },
  },
} satisfies Meta<typeof CodeBlock>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const HighlightedLines: Story = {
  args: {
    highlightLines: [5, 6, 7],
  },
}

export const ShellCommand: Story = {
  args: {
    code: 'npm install @opalacorp/ametista',
    language: 'bash',
    filename: undefined,
    showLineNumbers: false,
  },
}

export const WrappedAndMuted: Story = {
  args: {
    variant: 'muted',
    wrapLines: true,
    code: 'npx vitest run src/components/code-block --reporter=verbose --passWithNoTests',
    language: 'bash',
    filename: 'Terminal',
    showLineNumbers: false,
  },
}
