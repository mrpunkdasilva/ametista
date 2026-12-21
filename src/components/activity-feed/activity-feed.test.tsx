import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { Badge } from '../badge/badge'
import { ActivityFeed, type ActivityFeedItem } from './activity-feed'

const sampleEvents: ActivityFeedItem[] = [
  {
    id: 'evt-1',
    actor: { name: 'Ametista Assistant', isAgent: true },
    action: 'drafted summary for',
    target: 'Q4 Revenue Report',
    href: '#report-q4',
    description: 'Cross-checked 3 verified financial documents.',
    timestamp: '2 min ago',
    dateTime: '2026-12-19T22:50:00Z',
    category: 'ai',
    meta: <Badge tone="success">Verified</Badge>,
  },
  {
    id: 'evt-2',
    actor: { name: 'Clara Mendes', avatarInitials: 'CM', roleLabel: 'Reviewer' },
    action: 'approved',
    target: 'Policy v2.4',
    timestamp: '18 min ago',
    dateTime: '2026-12-19T22:34:00Z',
    category: 'success',
  },
  {
    id: 'evt-3',
    actor: { name: 'Sync Service' },
    action: 'flagged outdated source in',
    target: 'Legacy Pricing Sheet',
    timestamp: '1 hour ago',
    dateTime: '2026-12-19T21:50:00Z',
    category: 'warning',
  },
]

describe('ActivityFeed', () => {
  it('renders chronological ordered events with semantic time elements and passes axe-core', async () => {
    const { container } = render(
      <ActivityFeed title="Audit stream" items={sampleEvents} variant="audit" />,
    )

    expect(screen.getByRole('heading', { name: 'Audit stream' })).toBeInTheDocument()
    expect(screen.getByText('3 events')).toBeInTheDocument()
    expect(screen.getByRole('list')).toBeInTheDocument()
    expect(screen.getAllByRole('listitem')).toHaveLength(3)

    const reportLink = screen.getByRole('link', { name: 'Q4 Revenue Report' })
    expect(reportLink).toHaveAttribute('href', '#report-q4')

    const timeElement = screen.getByText('2 min ago')
    expect(timeElement.tagName.toLowerCase()).toBe('time')
    expect(timeElement).toHaveAttribute('datetime', '2026-12-19T22:50:00Z')

    await expectNoA11yViolations(container)
  })

  it('renders zero-CLS loading skeleton state and empty state accessibly', async () => {
    const { container, rerender } = render(<ActivityFeed items={[]} loading skeletonCount={2} />)

    expect(screen.getByRole('status')).toHaveTextContent('Loading activity')
    await expectNoA11yViolations(container)

    rerender(<ActivityFeed items={[]} emptyMessage="No audit entries found." />)
    expect(screen.getByText('No audit entries found.')).toBeInTheDocument()
    await expectNoA11yViolations(container)
  })

  it('supports load-more pagination and polite live announcements', async () => {
    const user = userEvent.setup()
    const onLoadMore = vi.fn()

    render(
      <ActivityFeed
        items={sampleEvents}
        hasMore
        onLoadMore={onLoadMore}
        liveAnnouncement="New audit event added."
      />,
    )

    expect(screen.getByRole('status')).toHaveTextContent('New audit event added.')

    await user.click(screen.getByRole('button', { name: 'Load older activity' }))
    expect(onLoadMore).toHaveBeenCalledTimes(1)
  })
})
