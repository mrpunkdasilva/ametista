import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState, type ComponentProps } from 'react'
import { FacetFilter, type FacetFilterGroup, type FacetFilterValues } from './facet-filter'

const catalogGroups: FacetFilterGroup[] = [
  {
    id: 'category',
    label: 'Category',
    options: [
      { value: 'ui-components', label: 'UI Components', count: 42 },
      { value: 'ai-patterns', label: 'AI Patterns', count: 16 },
      { value: 'tokens', label: 'Design Tokens', count: 12 },
      { value: 'primitives', label: 'Layout Primitives', count: 19 },
    ],
  },
  {
    id: 'status',
    label: 'Release Status',
    maxVisibleOptions: 2,
    options: [
      { value: 'stable', label: 'Stable', count: 64 },
      { value: 'beta', label: 'Beta', count: 11 },
      { value: 'experimental', label: 'Experimental', count: 4 },
      { value: 'deprecated', label: 'Deprecated', count: 2, disabled: true },
    ],
  },
  {
    id: 'compliance',
    label: 'Accessibility',
    defaultOpen: true,
    options: [
      { value: 'wcag-aa', label: 'WCAG 2.2 AA', count: 89 },
      { value: 'reduced-motion', label: 'Reduced motion', count: 72 },
    ],
  },
]

const meta = {
  title: 'Components/Data/FacetFilter',
  component: FacetFilter,
  tags: ['autodocs'],
  args: {
    groups: catalogGroups,
    title: 'Filters',
    layout: 'sidebar',
  },
  parameters: {
    docs: {
      description: {
        component:
          'Multi-facet filter group for sidebar or inline layouts with collapsible sections, progressive option disclosure, match counts, and clear-all.',
      },
    },
  },
} satisfies Meta<typeof FacetFilter>

export default meta
type Story = StoryObj<typeof meta>

export const Sidebar: Story = {
  render: (args) => (
    <div className="max-w-xs">
      <FacetFilter
        {...args}
        defaultValue={{ category: ['ui-components'], compliance: ['wcag-aa'] }}
      />
    </div>
  ),
}

export const Inline: Story = {
  args: {
    layout: 'inline',
    collapsible: false,
    defaultValue: { status: ['stable'] },
  },
}

function ControlledFacetFilterDemo(args: ComponentProps<typeof FacetFilter>) {
  const [values, setValues] = useState<FacetFilterValues>({
    category: ['ai-patterns'],
  })

  return (
    <div className="flex max-w-xs flex-col gap-3">
      <FacetFilter {...args} value={values} onChange={setValues} />
      <p className="text-xs text-am-muted">
        Selected state: <code className="font-am-mono">{JSON.stringify(values)}</code>
      </p>
    </div>
  )
}

export const Controlled: Story = {
  render: (args) => <ControlledFacetFilterDemo {...args} />,
}
