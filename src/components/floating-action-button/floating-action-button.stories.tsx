import type { Meta, StoryObj } from '@storybook/react-vite'
import { EditIcon, MessageIcon, PlusIcon, SparklesIcon } from '../icon'
import { FloatingActionButton } from './floating-action-button'

const meta = {
  title: 'Components/Actions/FloatingActionButton',
  component: FloatingActionButton,
  tags: ['autodocs'],
  args: {
    label: 'Create project',
    icon: <PlusIcon className="size-6" />,
    position: 'static',
  },
  parameters: {
    docs: {
      description: {
        component:
          'Accessible primary floating action button (FAB) with circular and extended variants, WCAG 2.2 AA target sizing, and optional counter badge.',
      },
    },
  },
} satisfies Meta<typeof FloatingActionButton>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Extended: Story = {
  args: {
    label: 'Ask AI assistant',
    icon: <SparklesIcon className="size-5" />,
    extended: true,
    variant: 'primary',
  },
}

export const VariantsAndSizes: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-4">
      <FloatingActionButton
        label="Add record"
        icon={<PlusIcon className="size-6" />}
        variant="primary"
        size="md"
        position="static"
      />
      <FloatingActionButton
        label="Compose note"
        icon={<EditIcon className="size-6" />}
        variant="secondary"
        size="lg"
        position="static"
      />
      <FloatingActionButton
        label="Support chat"
        icon={<MessageIcon className="size-5" />}
        variant="surface"
        extended
        badge={4}
        position="static"
      />
    </div>
  ),
}
