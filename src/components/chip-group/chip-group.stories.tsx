import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { fn } from 'storybook/test'
import { SparklesIcon, TagIcon } from '../icon'
import { ChipGroup } from './chip-group'

const sampleOptions = [
  { value: 'all', label: 'All components', count: 42 },
  {
    value: 'ai',
    label: 'AI Patterns',
    count: 5,
    icon: <SparklesIcon aria-hidden="true" className="size-3.5" />,
  },
  {
    value: 'navigation',
    label: 'Navigation',
    count: 8,
    icon: <TagIcon aria-hidden="true" className="size-3.5" />,
  },
  { value: 'forms', label: 'Forms', count: 14 },
  { value: 'legacy', label: 'Deprecated', disabled: true },
] as const

const meta = {
  title: 'Components/Data Display/ChipGroup',
  component: ChipGroup,
  tags: ['autodocs'],
  args: {
    label: 'Component categories',
    options: sampleOptions,
    defaultValue: ['ai'],
    selectionMode: 'multiple',
    size: 'md',
    onValueChange: fn(),
  },
  argTypes: {
    selectionMode: {
      control: 'inline-radio',
      options: ['multiple', 'single'],
    },
    size: {
      control: 'inline-radio',
      options: ['sm', 'md'],
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          'Selectable and filterable chip group with `aria-pressed` toggle semantics, check icon reinforcement, and roving keyboard arrow focus.',
      },
    },
  },
} satisfies Meta<typeof ChipGroup>

export default meta
type Story = StoryObj<typeof meta>

export const MultipleFilters: Story = {}

export const SingleSelection: Story = {
  args: {
    selectionMode: 'single',
    allowEmpty: false,
    defaultValue: ['all'],
  },
}

export const SmallCompact: Story = {
  args: {
    size: 'sm',
    defaultValue: ['navigation', 'forms'],
  },
}

function ControlledChipGroupExample() {
  const [selected, setSelected] = useState<string[]>(['ai', 'forms'])

  return (
    <div className="flex flex-col gap-3">
      <ChipGroup
        label="Active filters"
        options={sampleOptions}
        value={selected}
        onValueChange={setSelected}
      />
      <p className="text-xs text-am-muted">
        Active: {selected.length > 0 ? selected.join(', ') : 'None'}
      </p>
    </div>
  )
}

export const Controlled: Story = {
  render: () => <ControlledChipGroupExample />,
}
