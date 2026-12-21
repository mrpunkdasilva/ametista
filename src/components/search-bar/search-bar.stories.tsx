import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { SearchBar } from './search-bar'

const meta = {
  title: 'Components/Forms/SearchBar',
  component: SearchBar,
  tags: ['autodocs'],
  args: {
    label: 'Search components',
    placeholder: 'Search components, tokens, or icons...',
    onSearch: fn(),
    onChange: fn(),
    onClear: fn(),
  },
  argTypes: {
    variant: {
      control: 'inline-radio',
      options: ['default', 'filled'],
    },
    size: {
      control: 'inline-radio',
      options: ['sm', 'md', 'lg'],
    },
    hideLabel: { control: 'boolean' },
    loading: { control: 'boolean' },
    submitIconOnly: { control: 'boolean' },
  },
  parameters: {
    docs: {
      description: {
        component:
          'Accessible search landmark form with labeled searchbox, zero-CLS clear button restoring focus, and submit control.',
      },
    },
  },
} satisfies Meta<typeof SearchBar>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithVisibleLabel: Story = {
  args: {
    hideLabel: false,
    defaultValue: 'Button',
    statusMessage: '4 matching components',
  },
}

export const FilledIconOnly: Story = {
  args: {
    variant: 'filled',
    submitIconOnly: true,
    size: 'sm',
  },
}

export const Loading: Story = {
  args: {
    defaultValue: 'design tokens',
    loading: true,
  },
}
