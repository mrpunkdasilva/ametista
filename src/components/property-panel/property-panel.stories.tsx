import type { Meta, StoryObj } from '@storybook/react-vite'
import { Badge } from '../badge'
import { PropertyPanel } from './property-panel'

const meta: Meta<typeof PropertyPanel> = {
  title: 'Components/Data Display/PropertyPanel',
  component: PropertyPanel,
  tags: ['autodocs'],
  args: {
    title: 'Deployment inspector',
    description: 'Active build metadata and runtime endpoints.',
    layout: 'horizontal',
    density: 'comfortable',
    items: [
      { label: 'Status', value: <Badge tone="success">Healthy</Badge> },
      {
        label: 'Deployment ID',
        value: 'dpl_8f42b91e0a',
        copyValue: 'dpl_8f42b91e0a',
        monospace: true,
      },
      { label: 'Region', value: 'gru1 (Sao Paulo)' },
      { label: 'Runtime', value: 'Node.js 22.x' },
    ],
  },
  parameters: {
    docs: {
      description: {
        component:
          'Inspector and details key-value property panel built on semantic definition lists (`<dl>`), supporting horizontal, stacked, and grid layouts, collapsible sections, and accessible clipboard copy actions.',
      },
    },
  },
}

export default meta

type Story = StoryObj<typeof PropertyPanel>

export const Default: Story = {}

export const GridLayout: Story = {
  args: {
    layout: 'grid',
    items: [
      { label: 'Owner', value: 'Platform Team' },
      { label: 'Environment', value: 'Production' },
      {
        label: 'Endpoint URL',
        value: 'https://api.opala.example/v2/health',
        copyValue: 'https://api.opala.example/v2/health',
        monospace: true,
        span: 2,
      },
    ],
  },
}

export const CollapsibleSections: Story = {
  args: {
    items: undefined,
    collapsible: true,
    density: 'compact',
    sections: [
      {
        id: 'summary',
        title: 'Summary',
        defaultOpen: true,
        items: [
          { label: 'Document', value: 'Q4 Financial Audit' },
          { label: 'Language', value: 'English (US)' },
        ],
      },
      {
        id: 'traceability',
        title: 'Traceability',
        defaultOpen: false,
        items: [
          {
            label: 'Checksum',
            value: 'sha256:9b71d224bd62f378',
            copyValue: 'sha256:9b71d224bd62f378',
            monospace: true,
          },
          { label: 'Verified by', value: 'Automated Policy Gate' },
        ],
      },
    ],
  },
}
