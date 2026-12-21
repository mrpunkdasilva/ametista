import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { Badge } from '../badge'
import { Button } from '../button'
import { SummaryCard } from './summary-card'

describe('SummaryCard', () => {
  it('renders semantic heading, line items, total, and footer actions', async () => {
    const { container } = render(
      <SummaryCard
        title="Order summary"
        description="Order #AM-4092"
        status={<Badge tone="success">Confirmed</Badge>}
        items={[
          {
            id: 'plan',
            label: 'Ametista Pro Plan',
            description: '2 seats × $29.00',
            value: '$58.00',
          },
          { id: 'discount', label: 'Annual discount', value: '-$10.00', tone: 'success' },
          { id: 'shipping', label: 'Digital delivery', value: 'Free', tone: 'muted' },
        ]}
        total={{
          label: 'Total due',
          description: 'Includes applicable taxes',
          value: '$48.00',
        }}
        footer={<Button className="w-full">Complete checkout</Button>}
      />,
    )

    const region = screen.getByRole('region', { name: 'Order summary' })
    expect(region).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 3, name: 'Order summary' })).toBeInTheDocument()
    expect(screen.getByText('Confirmed')).toBeInTheDocument()
    expect(screen.getByText('Ametista Pro Plan')).toBeInTheDocument()
    expect(screen.getByText('$58.00')).toBeInTheDocument()
    expect(screen.getByText('-$10.00')).toBeInTheDocument()
    expect(screen.getByText('$48.00')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Complete checkout' })).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('renders empty state message when no items or children are provided', async () => {
    const { container } = render(
      <SummaryCard title="Task breakdown" emptyMessage="No tasks queued yet." />,
    )

    expect(screen.getByText('No tasks queued yet.')).toBeInTheDocument()
    await expectNoA11yViolations(container)
  })

  it('supports custom heading level, strikethrough values, and children slot', async () => {
    const { container } = render(
      <SummaryCard
        as="article"
        variant="filled"
        title="Run summary"
        headingLevel={2}
        items={[
          { label: 'Setup fee', value: '$25.00', strikethrough: true, tone: 'muted' },
          { label: 'Verified steps', value: '12 / 12', tone: 'success' },
        ]}
      >
        <p className="text-xs text-am-muted">All checks completed automatically.</p>
      </SummaryCard>,
    )

    expect(screen.getByRole('heading', { level: 2, name: 'Run summary' })).toBeInTheDocument()
    expect(screen.getByText('$25.00')).toHaveClass('line-through')
    expect(screen.getByText('All checks completed automatically.')).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })
})
