import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Badge } from '../badge/badge'
import { Button } from '../button/button'
import { PageHeader } from './page-header'

const meta: Meta<typeof PageHeader> = {
  title: 'Components/Navigation/PageHeader',
  component: PageHeader,
  tags: ['autodocs'],
  args: {
    eyebrow: 'Billing & Revenue',
    title: 'Invoices & Payouts',
    description: 'Review settlement schedules, download fiscal receipts, and manage payout rules.',
    badge: <Badge tone="success">Synced</Badge>,
    breadcrumbs: [
      { label: 'Home', href: '#home' },
      { label: 'Finance', href: '#finance' },
      { label: 'Invoices & Payouts' },
    ],
    meta: (
      <>
        <span>Updated 5m ago</span>
        <span>•</span>
        <span>Owner: Finance Team</span>
      </>
    ),
    actions: (
      <>
        <Button variant="secondary" onClick={fn()}>
          Export CSV
        </Button>
        <Button variant="primary" onClick={fn()}>
          Create invoice
        </Button>
      </>
    ),
  },
  parameters: {
    docs: {
      description: {
        component:
          'Structured page header with semantic `<nav aria-label>` breadcrumbs, optional back navigation, heading hierarchy, metadata, and responsive actions.',
      },
    },
  },
}

export default meta

type Story = StoryObj<typeof PageHeader>

export const Default: Story = {}

export const WithBackButton: Story = {
  args: {
    breadcrumbs: undefined,
    backLabel: 'Back to invoices',
    onBack: fn(),
  },
}
