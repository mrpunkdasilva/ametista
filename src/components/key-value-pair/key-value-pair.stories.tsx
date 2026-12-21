import type { Meta, StoryObj } from '@storybook/react-vite'
import { CalendarIcon, GlobeIcon, KeyIcon } from '../icon'
import { Badge } from '../badge/badge'
import { KeyValueList, KeyValuePair } from './key-value-pair'

const meta = {
  title: 'Components/Data Display/KeyValuePair',
  component: KeyValuePair,
  tags: ['autodocs'],
  args: {
    label: 'Environment',
    value: 'Production',
    layout: 'between',
    size: 'md',
    divider: false,
    monospace: false,
    copyable: false,
  },
  argTypes: {
    layout: {
      control: 'select',
      options: ['between', 'inline', 'stacked'],
    },
    size: {
      control: 'select',
      options: ['sm', 'md'],
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          'Compact aligned label-value row for metadata, receipts, and inspection panels. Supports `between`, `inline`, and `stacked` layouts, optional copy-to-clipboard with live status announcement, and semantic `<dl>` grouping via `KeyValueList`.',
      },
    },
  },
} satisfies Meta<typeof KeyValuePair>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const MonospaceCopyable: Story = {
  args: {
    label: 'API Key',
    hint: 'Read-only scope',
    value: 'am_live_9842f1c0b3',
    icon: <KeyIcon className="size-3.5" />,
    monospace: true,
    copyable: true,
    divider: true,
  },
}

export const StackedLayout: Story = {
  args: {
    label: 'Region',
    value: 'sa-east-1 (São Paulo)',
    layout: 'stacked',
    icon: <GlobeIcon className="size-3.5" />,
  },
}

export const GroupedMetadataList: Story = {
  render: () => (
    <div className="max-w-md rounded-am-lg border border-am-border bg-am-surface px-4 py-2 shadow-am-sm">
      <KeyValueList divided aria-label="Deployment metadata">
        <KeyValuePair label="Status" value={<Badge tone="success">Healthy</Badge>} />
        <KeyValuePair label="Deployment ID" value="dep_7f91c2a" monospace copyable />
        <KeyValuePair label="Region" value="sa-east-1" icon={<GlobeIcon className="size-3.5" />} />
        <KeyValuePair
          label="Created"
          value="2026-12-19 18:40 UTC"
          icon={<CalendarIcon className="size-3.5" />}
          monospace
        />
      </KeyValueList>
    </div>
  ),
}
