import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { CopyIcon, EditIcon, ShareIcon, SparklesIcon, TrashIcon } from '../icon'
import { ActionBar, type ActionBarItem } from './action-bar'

const items: ActionBarItem[] = [
  {
    id: 'summarize',
    label: 'Summarize',
    icon: <SparklesIcon aria-hidden="true" className="size-4" />,
    tone: 'primary',
    shortcut: 'S',
  },
  {
    id: 'rewrite',
    label: 'Rewrite',
    icon: <EditIcon aria-hidden="true" className="size-4" />,
    pressed: true,
  },
  {
    id: 'copy',
    label: 'Copy',
    icon: <CopyIcon aria-hidden="true" className="size-4" />,
  },
  {
    id: 'share',
    label: 'Share',
    icon: <ShareIcon aria-hidden="true" className="size-4" />,
    iconOnly: true,
  },
  {
    id: 'delete',
    label: 'Delete',
    icon: <TrashIcon aria-hidden="true" className="size-4" />,
    tone: 'danger',
  },
]

const meta: Meta<typeof ActionBar> = {
  title: 'Components/Navigation/ActionBar',
  component: ActionBar,
  tags: ['autodocs'],
  args: {
    items,
    label: 'Selection actions',
    onAction: fn(),
    onDismiss: fn(),
  },
  parameters: {
    docs: {
      description: {
        component:
          'Floating, docked, or inline multi-action toolbar implementing WAI-ARIA `role="toolbar"` roving tabindex, arrow-key navigation, Home/End jumps, and optional selection status.',
      },
    },
  },
}

export default meta

type Story = StoryObj<typeof ActionBar>

export const InlineWithSelection: Story = {
  args: {
    placement: 'inline',
    selectionCount: 3,
  },
}

export const DockedBottom: Story = {
  args: {
    placement: 'docked',
    position: 'bottom',
    selectionCount: 5,
  },
}

export const VerticalFloating: Story = {
  args: {
    placement: 'inline',
    orientation: 'vertical',
    selectionCount: 2,
  },
}

export const CompactIconOnly: Story = {
  args: {
    size: 'sm',
    items: items.map((item) => ({ ...item, iconOnly: true })),
    onDismiss: undefined,
  },
}
