import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { CpuIcon, GlobeIcon, ShieldCheckIcon, ZapIcon } from '../icon'
import { Badge } from '../badge/badge'
import { ListBox, type ListBoxOption } from './list-box'

const regionOptions: ListBoxOption[] = [
  {
    value: 'sa-east-1',
    label: 'São Paulo (sa-east-1)',
    description: 'Lowest latency for Brazil & LATAM',
    icon: <GlobeIcon className="size-4" />,
    badge: <Badge tone="success">Recommended</Badge>,
  },
  {
    value: 'us-east-1',
    label: 'N. Virginia (us-east-1)',
    description: 'Primary US East cluster',
    icon: <CpuIcon className="size-4" />,
  },
  {
    value: 'eu-west-1',
    label: 'Ireland (eu-west-1)',
    description: 'EU GDPR compliant region',
    icon: <ShieldCheckIcon className="size-4" />,
  },
  {
    value: 'ap-south-1',
    label: 'Mumbai (ap-south-1)',
    description: 'Maintenance window active',
    icon: <ZapIcon className="size-4" />,
    disabled: true,
  },
]

const meta = {
  title: 'Components/Inputs/ListBox',
  component: ListBox,
  tags: ['autodocs'],
  args: {
    label: 'Deployment region',
    options: regionOptions,
    hint: 'Use arrow keys or type a letter to jump to an option.',
    onValueChange: fn(),
    onValuesChange: fn(),
  },
  parameters: {
    docs: {
      description: {
        component:
          'Accessible WAI-ARIA `listbox` widget supporting single and multi-selection (`aria-multiselectable`), `aria-activedescendant` keyboard navigation, disabled option skipping, `Ctrl/Cmd+A` select-all, and character type-ahead.',
      },
    },
  },
} satisfies Meta<typeof ListBox>

export default meta
type Story = StoryObj<typeof meta>

export const SingleSelection: Story = {
  args: {
    defaultValue: 'sa-east-1',
  },
}

export const MultiSelection: Story = {
  args: {
    label: 'Enabled regions',
    multiple: true,
    showSelectionCount: true,
    defaultValues: ['sa-east-1', 'eu-west-1'],
  },
}

export const WithError: Story = {
  args: {
    required: true,
    error: 'Please select at least one deployment region.',
  },
}

export const Empty: Story = {
  args: {
    options: [],
    emptyMessage: 'No regions match the current workspace policy.',
  },
}
