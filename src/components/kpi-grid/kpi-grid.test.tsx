import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { DollarSignIcon, UsersIcon } from '../icon'
import { KpiCard, KpiGrid, type KpiItem } from './kpi-grid'

const sampleItems: KpiItem[] = [
  {
    id: 'revenue',
    label: 'Monthly Revenue',
    value: '$48,920',
    delta: '+14.2%',
    deltaTone: 'positive',
    deltaLabel: 'vs. last month',
    icon: <DollarSignIcon className="size-4" />,
    href: '#revenue',
  },
  {
    id: 'churn',
    label: 'Churn Rate',
    value: '1.8%',
    delta: '-0.4%',
    deltaTone: 'negative',
    deltaLabel: 'vs. last month',
    icon: <UsersIcon className="size-4" />,
  },
]

describe('KpiGrid', () => {
  it('renders responsive KPI cards with semantic list and accessible trend text', async () => {
    const { container } = render(
      <KpiGrid items={sampleItems} ariaLabel="Executive KPIs" headingLevel="h2" />,
    )

    expect(screen.getByRole('region', { name: 'Executive KPIs' })).toBeInTheDocument()
    expect(screen.getAllByRole('listitem')).toHaveLength(2)
    expect(screen.getByRole('heading', { level: 2, name: 'Monthly Revenue' })).toBeInTheDocument()
    expect(screen.getByText('$48,920')).toBeInTheDocument()
    expect(screen.getByText('Increase:')).toBeInTheDocument()
    expect(screen.getByText('Decrease:')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'View details for Monthly Revenue' })).toHaveAttribute(
      'href',
      '#revenue',
    )

    await expectNoA11yViolations(container)
  })

  it('supports composable KpiCard children', async () => {
    const { container } = render(
      <KpiGrid columns={{ mobile: 1, tablet: 2 }} density="compact">
        <KpiCard label="Active Agents" value={24} delta="0%" deltaTone="neutral" />
        <KpiCard label="Avg. Latency" value="310 ms" description="P95 across API routes" />
      </KpiGrid>,
    )

    expect(screen.getByText('Active Agents')).toBeInTheDocument()
    expect(screen.getByText('24')).toBeInTheDocument()
    expect(screen.getByText('No change:')).toBeInTheDocument()
    expect(screen.getByText('P95 across API routes')).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('renders zero-CLS skeleton cards when loading', async () => {
    const { container } = render(<KpiGrid loading skeletonCount={3} ariaLabel="Loading KPIs" />)

    const region = screen.getByRole('region', { name: 'Loading KPIs' })
    expect(region).toHaveAttribute('aria-busy', 'true')
    expect(screen.getByRole('status')).toHaveTextContent('Loading key performance indicators')
    expect(screen.getAllByRole('listitem')).toHaveLength(3)

    await expectNoA11yViolations(container)
  })
})
