import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { MultiSelect, type MultiSelectOption } from './multi-select'

const options: MultiSelectOption[] = [
  { value: 'design', label: 'Design', description: 'UI, tokens, and prototypes' },
  { value: 'engineering', label: 'Engineering', description: 'Frontend & backend delivery' },
  { value: 'product', label: 'Product', description: 'Roadmap and discovery' },
  { value: 'qa', label: 'Quality Assurance', description: 'Automated and manual testing' },
  { value: 'legal', label: 'Legal', disabled: true },
]

const meta = {
  title: 'Components/Forms/MultiSelect',
  component: MultiSelect,
  tags: ['autodocs'],
  args: {
    label: 'Teams',
    hint: 'Select one or more teams to notify.',
    options,
    defaultValue: ['design', 'engineering'],
    onValueChange: fn(),
  },
  parameters: {
    docs: {
      description: {
        component:
          'Accessible multi-select dropdown with removable tag chips, optional search filtering, max-selection support, and full keyboard navigation.',
      },
    },
  },
} satisfies Meta<typeof MultiSelect>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const MaxTwoSelected: Story = {
  args: {
    label: 'Priority teams',
    maxSelected: 2,
    defaultValue: ['design'],
  },
}

export const WithError: Story = {
  args: {
    label: 'Required teams',
    required: true,
    defaultValue: [],
    error: 'Select at least one team.',
  },
}
