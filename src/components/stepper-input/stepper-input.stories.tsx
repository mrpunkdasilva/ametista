import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { fn } from 'storybook/test'
import { StepperInput } from './stepper-input'

const meta = {
  title: 'Components/Forms/StepperInput',
  component: StepperInput,
  tags: ['autodocs'],
  args: {
    label: 'Quantity',
    min: 0,
    max: 10,
    defaultValue: 1,
    onChange: fn(),
  },
  parameters: {
    docs: {
      description: {
        component:
          'Compact +/- numeric quantity stepper with min/max bounds, full ARIA spinbutton keyboard support, and tabular-nums layout stability.',
      },
    },
  },
} satisfies Meta<typeof StepperInput>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

function ControlledDemo() {
  const [qty, setQty] = useState(2)
  return (
    <StepperInput
      label="Licenses"
      hint="Between 1 and 25 seats"
      min={1}
      max={25}
      value={qty}
      onChange={setQty}
      unit="seats"
    />
  )
}

export const Controlled: Story = {
  render: () => <ControlledDemo />,
}

export const CompactInline: Story = {
  args: {
    label: undefined,
    ariaLabel: 'Item quantity',
    size: 'sm',
    defaultValue: 1,
    min: 1,
    max: 5,
  },
}

export const Sizes: Story = {
  render: () => (
    <div className="flex flex-wrap items-end gap-4">
      <StepperInput label="Small" size="sm" defaultValue={1} max={10} />
      <StepperInput label="Medium" size="md" defaultValue={2} max={10} />
      <StepperInput label="Large" size="lg" defaultValue={3} max={10} />
    </div>
  ),
}

export const DisabledAndError: Story = {
  render: () => (
    <div className="flex flex-wrap items-start gap-6">
      <StepperInput label="Out of stock" defaultValue={0} min={0} max={0} disabled />
      <StepperInput
        label="Order limit"
        defaultValue={5}
        min={1}
        max={5}
        error="Maximum of 5 units per order."
      />
    </div>
  ),
}
