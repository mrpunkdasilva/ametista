import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { AutocompleteInput, type AutocompleteOption } from './autocomplete-input'

const sampleCountries: AutocompleteOption[] = [
  { value: 'br', label: 'Brazil', description: 'South America · UTC-3' },
  { value: 'pt', label: 'Portugal', description: 'Europe · UTC+0' },
  { value: 'ca', label: 'Canada', description: 'North America · UTC-5' },
  { value: 'jp', label: 'Japan', description: 'Asia · UTC+9' },
  { value: 'de', label: 'Germany', description: 'Europe · UTC+1' },
  { value: 'aq', label: 'Antarctica', description: 'Unavailable', disabled: true },
]

const meta = {
  title: 'Components/Forms/AutocompleteInput',
  component: AutocompleteInput,
  tags: ['autodocs'],
  args: {
    label: 'Destination',
    placeholder: 'Type a country or region...',
    options: sampleCountries,
    onSelect: fn(),
    onValueChange: fn(),
  },
  parameters: {
    docs: {
      description: {
        component:
          'Accessible synchronous and asynchronous autocomplete input implementing the WAI-ARIA combobox pattern with debounced `AbortController` queries, keyboard navigation, query match highlighting, and live status announcements.',
      },
    },
  },
} satisfies Meta<typeof AutocompleteInput>

export default meta
type Story = StoryObj<typeof meta>

export const SyncOptions: Story = {}

export const AsyncSearch: Story = {
  args: {
    label: 'Remote lookup',
    hint: 'Searches asynchronously with 250ms debounce and automatic cancellation.',
    options: undefined,
    onSearch: async (query, signal) => {
      await new Promise((resolve) => setTimeout(resolve, 250))
      if (signal.aborted) return []
      return sampleCountries.filter(
        (item) =>
          item.label.toLowerCase().includes(query.toLowerCase()) ||
          (item.description?.toLowerCase().includes(query.toLowerCase()) ?? false),
      )
    },
  },
}

export const WithValidationError: Story = {
  args: {
    required: true,
    error: 'Please choose a valid destination.',
  },
}
