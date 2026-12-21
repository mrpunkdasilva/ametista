import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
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
    description: 'For prototypes',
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
    badge: 'Popular',
    highlighted: true,
    description: 'For growing teams',
    action: <Button size="sm">Choose Pro</Button>,
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 'Custom',
    description: 'Dedicated SLA',
    action: (
      <Button size="sm" variant="secondary">
        Contact sales
      </Button>
    ),
  },
]

const groups: readonly ComparisonFeatureGroup[] = [
  {
    id: 'capabilities',
    title: 'Core capabilities',
    features: [
      {
        id: 'tokens',
        label: 'Monthly tokens',
        description: 'Included usage quota',
        values: { starter: '50k', pro: '1M', enterprise: 'Unlimited' },
      },
      {
        id: 'sso',
        label: 'SAML SSO',
        values: { starter: false, pro: true, enterprise: true },
      },
    ],
  },
]

describe('ComparisonTable', () => {
  it('renders semantic headers, accessible boolean labels, and passes axe-core', async () => {
    const { container } = render(
      <ComparisonTable
        caption="Workspace plan comparison"
        plans={plans}
        groups={groups}
        actionPlacement="footer"
      />,
    )

    const region = screen.getByRole('region', { name: 'Plan comparison' })
    expect(region).toHaveAttribute('tabindex', '0')

    expect(screen.getByRole('columnheader', { name: /Starter/ })).toHaveAttribute('scope', 'col')
    expect(screen.getByRole('columnheader', { name: /Pro/ })).toHaveAttribute('scope', 'col')
    expect(screen.getByRole('rowheader', { name: /Monthly tokens/ })).toHaveAttribute(
      'scope',
      'row',
    )

    const ssoRow = screen.getByRole('rowheader', { name: 'SAML SSO' }).closest('tr')
    expect(ssoRow).not.toBeNull()
    if (ssoRow) {
      expect(within(ssoRow).getByText('Not included')).toBeInTheDocument()
      expect(within(ssoRow).getAllByText('Included')).toHaveLength(2)
    }

    expect(screen.getByRole('button', { name: 'Choose Pro' })).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('supports flat feature lists and compact density', async () => {
    const { container } = render(
      <ComparisonTable
        density="compact"
        plans={plans}
        features={[
          {
            id: 'audit',
            label: 'Audit logs',
            values: { starter: false, pro: '30 days', enterprise: '365 days' },
          },
        ]}
      />,
    )

    expect(screen.getByRole('rowheader', { name: 'Audit logs' })).toBeInTheDocument()
    expect(screen.getByText('365 days')).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })
})
