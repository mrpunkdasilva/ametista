import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState, type ComponentProps } from 'react'
import { Button } from '../button/button'
import { FilterBar, type FilterBarItem } from './filter-bar'

const initialFilters: FilterBarItem[] = [
  { id: 'cat-ui', group: 'Category', label: 'UI Components' },
  { id: 'status-stable', group: 'Status', label: 'Stable' },
  { id: 'skin-ametista', group: 'Skin', label: 'Ametista' },
  { id: 'a11y', label: 'WCAG 2.2 AA' },
]

const meta = {
  title: 'Components/Data/FilterBar',
  component: FilterBar,
  tags: ['autodocs'],
  args: {
    filters: initialFilters,
    resultCount: 28,
    emptyMessage: 'No active filters applied.',
  },
  parameters: {
    docs: {
      description: {
        component:
          'Active filter summary bar displaying removable filter chips, result count, overflow disclosure, and clear-all action.',
      },
    },
  },
} satisfies Meta<typeof FilterBar>

export default meta
type Story = StoryObj<typeof meta>

function InteractiveFilterBarDemo(args: ComponentProps<typeof FilterBar>) {
  const [filters, setFilters] = useState<FilterBarItem[]>(initialFilters)

  return (
    <div className="flex flex-col gap-3">
      <FilterBar
        {...args}
        filters={filters}
        resultCount={filters.length > 0 ? 28 : 120}
        onRemove={(id) => setFilters((prev) => prev.filter((item) => item.id !== id))}
        onClearAll={() => setFilters([])}
        trailing={
          filters.length === 0 ? (
            <Button size="sm" variant="secondary" onClick={() => setFilters(initialFilters)}>
              Reset demo
            </Button>
          ) : undefined
        }
      />
    </div>
  )
}

export const Interactive: Story = {
  render: (args) => <InteractiveFilterBarDemo {...args} />,
}

export const WithOverflow: Story = {
  args: {
    maxVisible: 2,
    onRemove: () => {},
    onClearAll: () => {},
  },
}
