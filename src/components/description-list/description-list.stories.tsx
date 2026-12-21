import type { Meta, StoryObj } from '@storybook/react-vite'
import { Badge } from '../badge/badge'
import { DescriptionList } from './description-list'

const meta = {
  title: 'Components/Data Display/DescriptionList',
  component: DescriptionList,
  tags: ['autodocs'],
  args: {
    bordered: true,
    layout: 'horizontal',
    items: [
      { id: 'name', term: 'Customer', details: 'Opala Consultoria Ltda.' },
      {
        id: 'id',
        term: 'Account ID',
        details: 'acct_01J9XK2M8Q',
        copyable: true,
        copyLabel: 'Copy account ID',
      },
      { id: 'status', term: 'Status', details: <Badge tone="success">Active</Badge> },
      {
        id: 'plan',
        term: 'Subscription tier',
        details: 'Enterprise Annual',
        description: 'Renews automatically on January 1, 2027.',
      },
    ],
  },
  parameters: {
    docs: {
      description: {
        component:
          'Semantic `<dl>/<dt>/<dd>` key-value metadata list supporting horizontal, vertical, and grid layouts, striped rows, empty fallbacks, and inline copyable values.',
      },
    },
  },
} satisfies Meta<typeof DescriptionList>

export default meta
type Story = StoryObj<typeof meta>

export const Horizontal: Story = {}

export const StripedVertical: Story = {
  args: {
    layout: 'vertical',
    striped: true,
  },
}

export const GridTwoColumns: Story = {
  args: {
    layout: 'grid',
    columns: 2,
    items: [
      { id: 'env', term: 'Environment', details: 'Production' },
      { id: 'region', term: 'Region', details: 'sa-east-1 (São Paulo)' },
      { id: 'runtime', term: 'Runtime', details: 'Node.js 22 LTS' },
      { id: 'commit', term: 'Deployment SHA', details: 'a84f2c9', copyable: true },
      {
        id: 'endpoint',
        term: 'Primary endpoint',
        details: 'https://api.ametista.opala.dev/v1',
        span: 2,
        copyable: true,
      },
    ],
  },
}

export const Composable: Story = {
  render: () => (
    <DescriptionList bordered layout="horizontal" aria-label="Invoice details">
      <DescriptionList.Item>
        <DescriptionList.Term>Invoice number</DescriptionList.Term>
        <DescriptionList.Details>INV-2026-0042</DescriptionList.Details>
      </DescriptionList.Item>
      <DescriptionList.Item>
        <DescriptionList.Term>Payment method</DescriptionList.Term>
        <DescriptionList.Details>Pix · Instant settlement</DescriptionList.Details>
      </DescriptionList.Item>
      <DescriptionList.Item>
        <DescriptionList.Term>Total paid</DescriptionList.Term>
        <DescriptionList.Details>R$ 2.490,00</DescriptionList.Details>
      </DescriptionList.Item>
    </DescriptionList>
  ),
}
