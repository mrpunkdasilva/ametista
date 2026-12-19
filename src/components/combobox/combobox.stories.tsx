import type { Meta, StoryObj } from '@storybook/react-vite'
import { Combobox, type ComboboxOption } from './combobox'

const frameworkOptions: ComboboxOption[] = [
  { value: 'react', label: 'React', description: 'UI library for web and native interfaces' },
  { value: 'vue', label: 'Vue', description: 'Approachable and versatile web framework' },
  { value: 'svelte', label: 'Svelte', description: 'Cybernetically enhanced web apps' },
  { value: 'solid', label: 'SolidJS', description: 'Simple and performant reactivity' },
  {
    value: 'angular',
    label: 'Angular',
    description: 'Full-featured enterprise framework',
    disabled: true,
  },
]

const meta = {
  title: 'Components/Forms/Combobox',
  component: Combobox,
  tags: ['autodocs'],
  args: {
    label: 'Framework',
    placeholder: 'Search frameworks...',
    options: frameworkOptions,
  },
  parameters: {
    docs: {
      description: {
        component:
          'Accessible combobox with local or async filtering, keyboard navigation, single and multiple selection with removable chips.',
      },
    },
  },
} satisfies Meta<typeof Combobox>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const MultipleSelection: Story = {
  args: {
    label: 'Technologies',
    multiple: true,
    defaultValues: ['react', 'svelte'],
    hint: 'Select one or more frameworks for your stack.',
  },
}

export const LoadingState: Story = {
  args: {
    label: 'Remote search',
    loading: true,
    options: [],
    placeholder: 'Type to search...',
  },
}

export const WithError: Story = {
  args: {
    required: true,
    error: 'Please select a valid framework.',
  },
}
