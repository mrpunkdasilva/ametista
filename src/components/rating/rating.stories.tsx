import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Rating } from './rating'

const meta = {
  title: 'Components/Forms/Rating',
  component: Rating,
  tags: ['autodocs'],
  args: {
    label: 'Service rating',
    defaultValue: 3,
    max: 5,
    readOnly: false,
  },
  argTypes: {
    max: { control: { type: 'number', min: 3, max: 10 } },
    readOnly: { control: 'boolean' },
  },
  parameters: {
    docs: {
      description: {
        component:
          'Star rating selector with `role="radiogroup"` and `role="radio"` buttons. Supports arrow keys, Home, and End navigation.',
      },
    },
  },
} satisfies Meta<typeof Rating>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const ReadOnly: Story = {
  args: {
    value: 4,
    readOnly: true,
    label: 'Average rating',
  },
}

function ControlledRating(args: React.ComponentProps<typeof Rating>) {
  const [score, setScore] = useState(2)
  return (
    <div className="flex flex-col gap-2">
      <Rating {...args} value={score} onChange={setScore} />
      <p className="text-xs text-am-muted">Selected rating: {score} of 5</p>
    </div>
  )
}

export const Controlled: Story = {
  render: (args) => <ControlledRating {...args} />,
}
