import type { Meta, StoryObj } from '@storybook/react-vite'
import { Chart, type ChartType } from './chart'

const CHART_TYPES: ChartType[] = [
  'line',
  'bar',
  'area',
  'donut',
  'pie',
  'horizontal-bar',
  'stacked-bar',
  'grouped-bar',
  'smooth-line',
  'smooth-area',
  'step-line',
  'stacked-area',
  'multi-line',
  'scatter',
  'bubble',
  'radar',
  'radial-bar',
  'gauge',
  'funnel',
  'waterfall',
  'lollipop',
  'bullet',
  'treemap',
  'heatmap',
]

const monthlyRevenue = [
  { label: 'Jan', value: 4200 },
  { label: 'Feb', value: 5800 },
  { label: 'Mar', value: 5100 },
  { label: 'Apr', value: 7400 },
  { label: 'May', value: 6900 },
  { label: 'Jun', value: 8600 },
]

const channelDistribution = [
  { label: 'Organic', value: 45 },
  { label: 'Direct', value: 25 },
  { label: 'Referral', value: 18 },
  { label: 'Social', value: 12 },
]

const regionalSeries = [
  { id: 'na', label: 'North America', values: [3200, 4100, 3800, 5200, 4900, 6100] },
  { id: 'eu', label: 'Europe', values: [2100, 2600, 2400, 3100, 3300, 3900] },
  { id: 'latam', label: 'Latin America', values: [1200, 1500, 1800, 2100, 2400, 2800] },
]

const meta = {
  title: 'Components/Data/Chart',
  component: Chart,
  tags: ['autodocs'],
  args: {
    data: monthlyRevenue,
    title: 'Monthly Revenue',
    subtitle: 'First half performance',
    height: 240,
    showGrid: true,
    showLegend: true,
  },
  argTypes: {
    type: {
      control: 'select',
      options: CHART_TYPES,
    },
    height: { control: { type: 'number', min: 140, max: 480, step: 20 } },
    showGrid: { control: 'boolean' },
    showLegend: { control: 'boolean' },
  },
  parameters: {
    docs: {
      description: {
        component:
          'Responsive and accessible SVG data visualization supporting 24 chart types with keyboard-focusable data points and a live inspection bar.',
      },
    },
  },
} satisfies Meta<typeof Chart>

export default meta
type Story = StoryObj<typeof meta>

export const LineChart: Story = {
  args: {
    type: 'line',
    formatValue: (value) => `$${value.toLocaleString()}`,
  },
}

export const BarChart: Story = {
  args: {
    type: 'bar',
    formatValue: (value) => `$${value.toLocaleString()}`,
  },
}

export const AreaChart: Story = {
  args: {
    type: 'area',
    formatValue: (value) => `$${value.toLocaleString()}`,
  },
}

export const DonutChart: Story = {
  args: {
    type: 'donut',
    title: 'Traffic Sources',
    subtitle: 'Share by acquisition channel',
    data: channelDistribution,
    formatValue: (value) => `${value}%`,
  },
}

export const PieChart: Story = {
  args: {
    type: 'pie',
    title: 'Market Share',
    subtitle: 'Distribution by channel',
    data: channelDistribution,
    formatValue: (value) => `${value}%`,
  },
}

export const HorizontalBarChart: Story = {
  args: {
    type: 'horizontal-bar',
    title: 'Feature Adoption',
    subtitle: 'Active teams per module',
    data: [
      { label: 'Workflows', value: 84 },
      { label: 'Analytics', value: 72 },
      { label: 'Billing', value: 58 },
      { label: 'Webhooks', value: 41 },
    ],
    formatValue: (value) => `${value}%`,
  },
}

export const StackedBarChart: Story = {
  args: {
    type: 'stacked-bar',
    title: 'Revenue by Region',
    subtitle: 'Stacked monthly breakdown',
    data: monthlyRevenue,
    series: regionalSeries,
    formatValue: (value) => `$${value.toLocaleString()}`,
  },
}

export const GroupedBarChart: Story = {
  args: {
    type: 'grouped-bar',
    title: 'Regional Comparison',
    subtitle: 'Side-by-side monthly revenue',
    data: monthlyRevenue,
    series: regionalSeries,
    formatValue: (value) => `$${value.toLocaleString()}`,
  },
}

export const SmoothLineChart: Story = {
  args: {
    type: 'smooth-line',
    title: 'Smoothed Revenue Trend',
    subtitle: 'Cubic spline interpolation',
    formatValue: (value) => `$${value.toLocaleString()}`,
  },
}

export const SmoothAreaChart: Story = {
  args: {
    type: 'smooth-area',
    title: 'Smoothed Growth Curve',
    subtitle: 'Cumulative monthly trajectory',
    formatValue: (value) => `$${value.toLocaleString()}`,
  },
}

export const StepLineChart: Story = {
  args: {
    type: 'step-line',
    title: 'Pricing Tier Transitions',
    subtitle: 'Step-wise monthly changes',
    formatValue: (value) => `$${value.toLocaleString()}`,
  },
}

export const StackedAreaChart: Story = {
  args: {
    type: 'stacked-area',
    title: 'Cumulative Regional Revenue',
    subtitle: 'Stacked area contribution',
    data: monthlyRevenue,
    series: regionalSeries,
    formatValue: (value) => `$${value.toLocaleString()}`,
  },
}

export const MultiLineChart: Story = {
  args: {
    type: 'multi-line',
    title: 'Multi-Region Trend',
    subtitle: 'Parallel series comparison',
    data: monthlyRevenue,
    series: regionalSeries,
    formatValue: (value) => `$${value.toLocaleString()}`,
  },
}

export const ScatterChart: Story = {
  args: {
    type: 'scatter',
    title: 'Latency vs Throughput',
    subtitle: 'Observed service endpoints',
    data: [
      { label: 'Auth', x: 12, value: 420 },
      { label: 'Search', x: 28, value: 890 },
      { label: 'Billing', x: 18, value: 310 },
      { label: 'Reports', x: 45, value: 640 },
      { label: 'Stream', x: 34, value: 980 },
    ],
    formatValue: (value) => `${value} req/s`,
  },
}

export const BubbleChart: Story = {
  args: {
    type: 'bubble',
    title: 'Campaign Impact',
    subtitle: 'Spend, conversion, and audience size',
    data: [
      { label: 'Email', x: 10, value: 320, size: 40 },
      { label: 'Search', x: 25, value: 680, size: 85 },
      { label: 'Social', x: 38, value: 510, size: 70 },
      { label: 'Partner', x: 52, value: 790, size: 55 },
    ],
    formatValue: (value) => `${value}`,
  },
}

export const RadarChart: Story = {
  args: {
    type: 'radar',
    title: 'Engineering Capabilities',
    subtitle: 'Team assessment across core pillars',
    data: [
      { label: 'Speed', value: 85 },
      { label: 'Quality', value: 92 },
      { label: 'Security', value: 88 },
      { label: 'Uptime', value: 95 },
      { label: 'DX', value: 80 },
    ],
    max: 100,
    formatValue: (value) => `${value}/100`,
  },
}

export const RadialBarChart: Story = {
  args: {
    type: 'radial-bar',
    title: 'Quarterly OKR Progress',
    subtitle: 'Completion rate per objective',
    data: [
      { label: 'Acquisition', value: 88 },
      { label: 'Retention', value: 76 },
      { label: 'Activation', value: 64 },
      { label: 'Expansion', value: 52 },
    ],
    max: 100,
    formatValue: (value) => `${value}%`,
  },
}

export const GaugeChart: Story = {
  args: {
    type: 'gauge',
    title: 'System Health Score',
    subtitle: 'Current SLA compliance',
    data: [{ label: 'Availability', value: 94 }],
    max: 100,
    formatValue: (value) => `${value}%`,
  },
}

export const FunnelChart: Story = {
  args: {
    type: 'funnel',
    title: 'Conversion Funnel',
    subtitle: 'Visitor to paid customer journey',
    data: [
      { label: 'Visitors', value: 12000 },
      { label: 'Signups', value: 4800 },
      { label: 'Activated', value: 2600 },
      { label: 'Paid', value: 1150 },
    ],
  },
}

export const WaterfallChart: Story = {
  args: {
    type: 'waterfall',
    title: 'Net Cash Flow Bridge',
    subtitle: 'Monthly inflows and outflows',
    data: [
      { label: 'Opening', value: 5000, delta: 5000 },
      { label: 'Sales', value: 3200, delta: 3200 },
      { label: 'Payroll', value: -2100, delta: -2100 },
      { label: 'Infra', value: -800, delta: -800 },
      { label: 'Upgrades', value: 1400, delta: 1400 },
    ],
    formatValue: (value) => `$${value.toLocaleString()}`,
  },
}

export const LollipopChart: Story = {
  args: {
    type: 'lollipop',
    title: 'Sprint Velocity',
    subtitle: 'Story points completed per sprint',
    data: [
      { label: 'S1', value: 34 },
      { label: 'S2', value: 42 },
      { label: 'S3', value: 38 },
      { label: 'S4', value: 51 },
      { label: 'S5', value: 47 },
    ],
    formatValue: (value) => `${value} pts`,
  },
}

export const BulletChart: Story = {
  args: {
    type: 'bullet',
    title: 'Department Targets',
    subtitle: 'Actual performance against quarterly goals',
    data: [
      { label: 'Sales', value: 82, target: 90 },
      { label: 'Support', value: 94, target: 85 },
      { label: 'Product', value: 71, target: 80 },
    ],
    max: 100,
    formatValue: (value) => `${value}%`,
  },
}

export const TreemapChart: Story = {
  args: {
    type: 'treemap',
    title: 'Storage Allocation',
    subtitle: 'Usage by data category',
    data: [
      { label: 'Media', value: 420 },
      { label: 'Backups', value: 280 },
      { label: 'Logs', value: 160 },
      { label: 'Indexes', value: 95 },
      { label: 'Cache', value: 45 },
    ],
    formatValue: (value) => `${value} GB`,
  },
}

export const HeatmapChart: Story = {
  args: {
    type: 'heatmap',
    title: 'Weekly Activity Matrix',
    subtitle: 'Deployments by day and team',
    data: [
      { label: 'Mon', value: 12 },
      { label: 'Tue', value: 19 },
      { label: 'Wed', value: 15 },
      { label: 'Thu', value: 24 },
      { label: 'Fri', value: 18 },
    ],
    series: [
      { id: 'core', label: 'Core', values: [4, 7, 5, 9, 6] },
      { id: 'web', label: 'Web', values: [6, 8, 7, 11, 9] },
      { id: 'mobile', label: 'Mobile', values: [2, 4, 3, 4, 3] },
    ],
    formatValue: (value) => `${value} deploys`,
  },
}
