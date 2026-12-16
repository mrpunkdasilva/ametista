import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Stepper } from './stepper'

const sampleSteps = [
  { id: 'personal', title: 'Personal info', description: 'Name and email' },
  { id: 'address', title: 'Address', description: 'Delivery location' },
  { id: 'payment', title: 'Payment', description: 'Card or Pix' },
  { id: 'review', title: 'Review', description: 'Confirm order' },
] as const

const meta = {
  title: 'Components/Navigation/Stepper',
  component: Stepper,
  tags: ['autodocs'],
  args: {
    steps: sampleSteps,
    currentStep: 1,
    orientation: 'horizontal',
  },
  argTypes: {
    orientation: {
      control: 'inline-radio',
      options: ['horizontal', 'vertical'],
    },
    currentStep: { control: { type: 'number', min: 0, max: 3 } },
  },
  parameters: {
    docs: {
      description: {
        component:
          'Step progress indicator for multi-step flows. Marks the active step with `aria-current="step"` and supports optional interactive navigation.',
      },
    },
  },
} satisfies Meta<typeof Stepper>

export default meta
type Story = StoryObj<typeof meta>

export const Horizontal: Story = {}

export const Vertical: Story = {
  args: {
    orientation: 'vertical',
    currentStep: 2,
  },
}

function InteractiveStepper(args: React.ComponentProps<typeof Stepper>) {
  const [step, setStep] = useState(1)
  return (
    <Stepper
      {...args}
      currentStep={step}
      onStepClick={(index) => setStep(index)}
    />
  )
}

export const Interactive: Story = {
  render: (args) => <InteractiveStepper {...args} />,
}
