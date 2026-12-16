import type { Meta, StoryObj } from '@storybook/react-vite'
import { Activity, DollarSign, FileCheck2, ShoppingBag, Users } from 'lucide-react'
import { useState } from 'react'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { ActivityFeed } from './activity-feed'
import { DataToolbar } from './data-toolbar'
import { KeyValueList } from './key-value-list'
import { MetricStrip } from './metric-strip'
import { StatCard } from './stat-card'

const meta: Meta<typeof MetricStrip> = {
  title: 'Sections/Data/Metrics & Lists',
  component: MetricStrip,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Components for displaying metrics, data toolbars, activity feeds, and key-value lists.',
      },
    },
  },
}

export default meta

type Story = StoryObj<typeof MetricStrip>

export const StatCardAndMetricStrip: Story = {
  render: () => (
    <div className="space-y-6">
      <div className="max-w-xs">
        <StatCard
          label="Monthly revenue"
          value="$128,400"
          change="+14.2%"
          trend="up"
          description="compared to previous month"
          icon={<DollarSign className="size-4" aria-hidden="true" />}
        />
      </div>

      <MetricStrip
        items={[
          {
            id: 'users',
            label: 'Active users',
            value: '12,480',
            change: '+8.1%',
            trend: 'up',
            description: 'last 30 days',
            icon: <Users className="size-4" aria-hidden="true" />,
          },
          {
            id: 'orders',
            label: 'Completed orders',
            value: '1,942',
            change: '-2.3%',
            trend: 'down',
            description: 'last 30 days',
            icon: <ShoppingBag className="size-4" aria-hidden="true" />,
          },
          {
            id: 'uptime',
            label: 'Availability',
            value: '99.98%',
            change: 'Stable',
            trend: 'neutral',
            description: 'continuous monitoring',
            icon: <Activity className="size-4" aria-hidden="true" />,
          },
          {
            id: 'sla',
            label: 'Resolved tickets',
            value: '418',
            change: '+19%',
            trend: 'up',
            description: 'target exceeded',
            icon: <FileCheck2 className="size-4" aria-hidden="true" />,
          },
        ]}
      />
    </div>
  ),
}

function DataToolbarDemo() {
  const [search, setSearch] = useState('')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [filters, setFilters] = useState([
    { id: 'status', label: 'Status: Active' },
    { id: 'plan', label: 'Plan: Enterprise' },
  ])

  return (
    <DataToolbar
      searchValue={search}
      onSearchChange={setSearch}
      searchPlaceholder="Search customers..."
      filters={filters}
      onRemoveFilter={(id) => setFilters((prev) => prev.filter((item) => item.id !== id))}
      viewMode={viewMode}
      onViewModeChange={setViewMode}
      actions={
        <Button variant="primary" size="sm">
          New record
        </Button>
      }
    />
  )
}

export const Toolbar: Story = {
  render: () => <DataToolbarDemo />,
}

export const ActivityTimeline: Story = {
  render: () => (
    <div className="max-w-2xl">
      <ActivityFeed
        items={[
          {
            id: 'a1',
            actor: 'Ana Souza',
            action: 'approved request',
            target: '#ORD-4092',
            time: '5 min ago',
            icon: <FileCheck2 className="size-4" aria-hidden="true" />,
          },
          {
            id: 'a2',
            actor: 'Bruno Lima',
            action: 'updated the billing limit to',
            target: '$50,000',
            time: '32 min ago',
          },
          {
            id: 'a3',
            actor: 'Carla Mendes',
            action: 'added 3 new members to the workspace',
            time: '2 hours ago',
          },
        ]}
      />
    </div>
  ),
}

export const KeyValueSummary: Story = {
  render: () => (
    <div className="max-w-3xl">
      <KeyValueList
        columns={3}
        label="Subscription details"
        items={[
          { label: 'Organization', value: 'Opala Consultoria Ltda.' },
          { label: 'Current plan', value: <Badge tone="primary">Enterprise</Badge> },
          { label: 'Billing cycle', value: 'Annual' },
          { label: 'Next renewal', value: '2027-01-15' },
          { label: 'Seats used', value: '18 of 25' },
          { label: 'Technical contact', value: 'contato@opala.dev' },
        ]}
      />
    </div>
  ),
}
