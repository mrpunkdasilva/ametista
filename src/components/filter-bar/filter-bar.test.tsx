import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { FilterBar, type FilterBarItem } from './filter-bar'

const sampleFilters: FilterBarItem[] = [
  { id: 'cat-ui', group: 'Category', label: 'UI Components' },
  { id: 'status-stable', group: 'Status', label: 'Stable' },
  { id: 'a11y-aa', label: 'WCAG 2.2 AA' },
]

describe('FilterBar', () => {
  it('renders active filter chips, result count, and passes axe-core checks', async () => {
    const { container } = render(
      <FilterBar
        filters={sampleFilters}
        resultCount={42}
        onRemove={vi.fn()}
        onClearAll={vi.fn()}
      />,
    )

    expect(screen.getByText('42 results')).toBeInTheDocument()
    expect(screen.getByText('UI Components')).toBeInTheDocument()
    expect(screen.getByText('Stable')).toBeInTheDocument()
    expect(screen.getByText('WCAG 2.2 AA')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Clear all' })).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('removes an individual chip and announces the removal', async () => {
    const user = userEvent.setup()
    const onRemove = vi.fn()

    render(<FilterBar filters={sampleFilters} onRemove={onRemove} onClearAll={vi.fn()} />)

    await user.click(screen.getByRole('button', { name: 'Remove Category: UI Components filter' }))

    expect(onRemove).toHaveBeenCalledWith('cat-ui', sampleFilters[0])
    expect(screen.getByRole('status')).toHaveTextContent('Removed filter Category: UI Components.')
  })

  it('clears all filters and toggles overflow chips when maxVisible is set', async () => {
    const user = userEvent.setup()
    const onClearAll = vi.fn()

    render(
      <FilterBar
        filters={sampleFilters}
        maxVisible={2}
        onRemove={vi.fn()}
        onClearAll={onClearAll}
      />,
    )

    expect(screen.queryByText('WCAG 2.2 AA')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: '+1 more' }))
    expect(screen.getByText('WCAG 2.2 AA')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Clear all' }))
    expect(onClearAll).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('status')).toHaveTextContent('All filters cleared.')
  })

  it('renders empty message when no filters are active', async () => {
    const { container } = render(
      <FilterBar filters={[]} resultCount={120} emptyMessage="No active filters" />,
    )

    expect(screen.getByText('120 results')).toBeInTheDocument()
    expect(screen.getByText('No active filters')).toBeInTheDocument()
    await expectNoA11yViolations(container)
  })
})
