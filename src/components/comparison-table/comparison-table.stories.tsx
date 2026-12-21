import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../button/button'
import {
  ComparisonTable,
  type ComparisonFeatureGroup,
  type ComparisonPlan,
} from './comparison-table'

const plans: readonly ComparisonPlan[] = [
  {
    id: 'starter',
    name: 'Starter',
    price: '$0',
    description: 'Essential tools for small apps',
    action: (
      <Button size="sm" variant="secondary">
        Start free
      </Button>
    ),
  },
  {
    id: 'pro',
    name: 'Pro',
    price: '$29/mo',
    badge: 'Recommended',
    highlighted: true,
    description: 'Everything needed for production',
    action: (
      <Button size="sm" variant="primary">
        Upgrade to Pro
      </Button>
    ),
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 'Custom',
    description: 'Dedicated support & compliance',
    action: (
      <Button size="sm" variant="secondary">
        Contact sales
      </Button>
    ),
  },
]

const groups: readonly ComparisonFeatureGroup[] = [
  {
    id: 'usage',
    title: 'Usage & limits',
    features: [
      {
        id: 'requests',
        label: 'Monthly API requests',
        description: 'Across all environments',
        values: { starter: '10,000', pro: '500,000', enterprise: 'Unlimited' },
      },
      {
        id: 'seats',
        label: 'Team seats',
        values: { starter: '2', pro: '15', enterprise: 'Unlimited' },
      },
    ],
  },
  {
    id: 'security',
    title: 'Security & compliance',
    features: [
      {
        id: 'sso',
        label: 'SAML Single Sign-On',
        values: { starter: false, pro: true, enterprise: true },
      },
      {
        id: 'audit',
        label: 'Immutable audit logs',
        values: { starter: false, pro: '30 days', enterprise: '365 days' },
      },
      {
        id: 'sla',
        label: '99.99% uptime SLA',
        values: { starter: false, pro: false, enterprise: true },
      },
    ],
  },
]

const meta = {
  title: 'Components/Data Display/ComparisonTable',
  component: ComparisonTable,
  tags: ['autodocs'],
  args: {
    caption: 'Plan feature comparison',
    plans,
    groups,
    actionPlacement: 'header',
  },
  parameters: {
    docs: {
      description: {
        component:
          'Semantic plan and feature comparison matrix with `<th scope="col">` and `<th scope="row">` headers, keyboard-scrollable overflow container, grouped sections, and screen-reader accessible boolean indicators.',
      },
    },
  },
} satisfies Meta<typeof ComparisonTable>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const FooterActionsCompact: Story = {
  args: {
    density: 'compact',
    actionPlacement: 'footer',
    stickyHeader: true,
  },
}
