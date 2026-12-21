import type { Meta, StoryObj } from '@storybook/react-vite'
import { CopyIcon, EditIcon, SparklesIcon, TrashIcon } from '../icon'
import { fn } from 'storybook/test'
import { ContextMenu } from './context-menu'

const meta = {
  title: 'Components/Overlay/ContextMenu',
  component: ContextMenu,
  tags: ['autodocs'],
  args: {
    ariaLabel: 'Generated draft canvas',
    items: [
      {
        id: 'summarize',
        label: 'Summarize selection',
        icon: <SparklesIcon aria-hidden="true" className="size-4" />,
        shortcut: 'Ctrl+J',
        onSelect: fn(),
      },
      {
        id: 'edit',
        label: 'Edit inline',
        icon: <EditIcon aria-hidden="true" className="size-4" />,
        shortcut: 'E',
        onSelect: fn(),
      },
      {
        id: 'copy',
        label: 'Copy snippet',
        icon: <CopyIcon aria-hidden="true" className="size-4" />,
        shortcut: 'Ctrl+C',
        onSelect: fn(),
      },
      {
        id: 'delete',
        label: 'Remove item',
        icon: <TrashIcon aria-hidden="true" className="size-4" />,
        danger: true,
        separatorBefore: true,
        onSelect: fn(),
      },
    ],
    children: (
      <div className="flex min-h-36 items-center justify-center rounded-am-md border border-dashed border-am-border bg-am-surface-muted p-6 text-center text-sm text-am-muted">
        Right-click anywhere in this box, or focus it and press{' '}
        <kbd className="mx-1 rounded-am-sm border border-am-border bg-am-surface px-1.5 py-0.5 font-am-mono text-xs text-am-foreground">
          Shift+F10
        </kbd>
        .
      </div>
    ),
  },
  parameters: {
    docs: {
      description: {
        component:
          'Right-click, long-press, and keyboard-triggered (`Shift+F10` / `ContextMenu` key) contextual menu built on Base UI primitives with arrow-key navigation and Escape focus restoration.',
      },
    },
  },
} satisfies Meta<typeof ContextMenu>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const GroupedItems: Story = {
  args: {
    items: [],
    groups: [
      {
        id: 'ai',
        label: 'AI actions',
        items: [
          {
            id: 'rewrite',
            label: 'Improve clarity',
            icon: <SparklesIcon aria-hidden="true" className="size-4" />,
            onSelect: fn(),
          },
        ],
      },
      {
        id: 'file',
        label: 'Document',
        items: [
          {
            id: 'copy',
            label: 'Duplicate',
            icon: <CopyIcon aria-hidden="true" className="size-4" />,
            onSelect: fn(),
          },
          {
            id: 'delete',
            label: 'Move to trash',
            icon: <TrashIcon aria-hidden="true" className="size-4" />,
            danger: true,
            onSelect: fn(),
          },
        ],
      },
    ],
  },
}
