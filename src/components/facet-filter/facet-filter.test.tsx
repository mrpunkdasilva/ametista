import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { FacetFilter, type FacetFilterGroup } from './facet-filter'

const sampleGroups: FacetFilterGroup[] = [
  {
    id: 'category',
    label: 'Category',
    options: [
      { value: 'analytics', label: 'Analytics', count: 14 },
      { value: 'automation', label: 'Automation', count: 8 },
      { value: 'security', label: 'Security', count: 5, disabled: true },
    ],
  },
  {
    id: 'status',
    label: 'Status',
    maxVisibleOptions: 2,
    options: [
      { value: 'active', label: 'Active', count: 22 },
      { value: 'beta', label: 'Beta', count: 6 },
      { value: 'deprecated', label: 'Deprecated', count: 2 },
    ],
  },
]

describe('FacetFilter', () => {
  it('renders facet groups, option counts, and passes axe-core checks', async () => {
    const { container } = render(<FacetFilter groups={sampleGroups} />)

    expect(screen.getByRole('heading', { name: 'Filters' })).toBeInTheDocument()
    expect(screen.getByLabelText(/Analytics/)).toBeInTheDocument()
    expect(screen.getByText('14')).toBeInTheDocument()
    expect(screen.getByLabelText(/Security/)).toBeDisabled()

    await expectNoA11yViolations(container)
  })

  it('toggles facet options and updates active filter state', async () => {
    const user = userEvent.setup()
    const handleChange = vi.fn()

    render(<FacetFilter groups={sampleGroups} onChange={handleChange} />)

    const analyticsCheckbox = screen.getByLabelText(/Analytics/)
    await user.click(analyticsCheckbox)

    expect(analyticsCheckbox).toBeChecked()
    expect(handleChange).toHaveBeenCalledWith({ category: ['analytics'] })
    expect(screen.getByRole('status')).toHaveTextContent('Analytics applied. 1 filter active.')

    await user.click(analyticsCheckbox)
    expect(analyticsCheckbox).not.toBeChecked()
    expect(handleChange).toHaveBeenLastCalledWith({})
  })

  it('clears all active filters via the clear-all button', async () => {
    const user = userEvent.setup()
    const handleChange = vi.fn()
    const handleClearAll = vi.fn()

    render(
      <FacetFilter
        groups={sampleGroups}
        defaultValue={{ category: ['analytics'], status: ['active'] }}
        onChange={handleChange}
        onClearAll={handleClearAll}
      />,
    )

    const clearBtn = screen.getByRole('button', { name: 'Clear all' })
    expect(clearBtn).toBeEnabled()

    await user.click(clearBtn)

    expect(handleChange).toHaveBeenCalledWith({})
    expect(handleClearAll).toHaveBeenCalledTimes(1)
    expect(screen.getByLabelText(/Analytics/)).not.toBeChecked()
    expect(screen.getByRole('status')).toHaveTextContent('All filters cleared.')
  })

  it('collapses and expands facet groups and discloses overflow options', async () => {
    const user = userEvent.setup()

    render(<FacetFilter groups={sampleGroups} />)

    expect(screen.queryByLabelText(/Deprecated/)).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Show 1 more' }))
    expect(screen.getByLabelText(/Deprecated/)).toBeInTheDocument()

    const categoryToggle = screen.getByRole('button', { name: /Category/i })
    expect(categoryToggle).toHaveAttribute('aria-expanded', 'true')
    await user.click(categoryToggle)
    expect(categoryToggle).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByLabelText(/Analytics/)).not.toBeInTheDocument()
  })

  it('supports inline layout without accessibility violations', async () => {
    const { container } = render(
      <FacetFilter
        groups={sampleGroups}
        layout="inline"
        defaultValue={{ category: ['automation'] }}
      />,
    )

    expect(screen.getByLabelText(/Automation/)).toBeChecked()
    await expectNoA11yViolations(container)
  })
})
