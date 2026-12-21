import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { NumberInput } from './number-input'

const meta: Meta<typeof NumberInput> = {
  title: 'Components/Forms/NumberInput',
  component: NumberInput,
  tags: ['autodocs'],
  args: {
    label: 'Quantity',
    defaultValue: 2,
    min: 0,
    max: 99,
    step: 1,
    onChange: fn(),
  },
  parameters: {
    docs: {
      description: {
        component:
          'Accessible numeric stepper input implementing the WAI-ARIA `spinbutton` pattern with keyboard stepping (`ArrowUp`/`ArrowDown`, `PageUp`/`PageDown`, `Home`/`End`), min/max clamping, and decimal precision safety.',
      },
    },
  },
}

export default meta

type Story = StoryObj<typeof NumberInput>

export const Default: Story = {}

export const DecimalWithUnit: Story = {
  args: {
    label: 'Discount rate',
    defaultValue: 2.5,
    min: 0,
    max: 50,
    step: 0.5,
    unit: '%',
    hint: 'Step in 0.5% increments',
  },
}

export const WithError: Story = {
  args: {
    label: 'Seats',
    defaultValue: 1,
    min: 2,
    max: 20,
    error: 'Minimum of 2 seats required for team plans.',
  },
}

export const Sizes: Story = {
  render: () => (
    <div className="flex max-w-xs flex-col gap-4">
      <NumberInput label="Small" size="sm" defaultValue={1} min={0} max={10} />
      <NumberInput label="Medium" size="md" defaultValue={5} min={0} max={10} />
      <NumberInput label="Large" size="lg" defaultValue={8} min={0} max={10} />
    </div>
  ),
}
