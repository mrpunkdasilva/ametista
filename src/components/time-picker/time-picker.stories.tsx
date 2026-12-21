import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { fn } from 'storybook/test'
import { TimePicker } from './time-picker'

const meta = {
  title: 'Components/Forms/TimePicker',
  component: TimePicker,
  tags: ['autodocs'],
  args: {
    label: 'Appointment time',
    defaultValue: '09:30',
    onChange: fn(),
  },
  parameters: {
    docs: {
      description: {
        component:
          'Accessible time selection input with direct HH:mm keyboard parsing, arrow-key stepping, 12h/24h display formatting, and an hour/minute dialog popover.',
      },
    },
  },
} satisfies Meta<typeof TimePicker>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: (args) => (
    <div className="max-w-xs pb-64">
      <TimePicker {...args} />
    </div>
  ),
}

function TwelveHourDemo() {
  const [time, setTime] = useState<string | undefined>('14:30')
  return (
    <div className="max-w-xs pb-64">
      <TimePicker
        label="Webinar start"
        hint={`Canonical value: ${time ?? 'none'}`}
        format="12h"
        minuteStep={15}
        value={time}
        onChange={setTime}
      />
    </div>
  )
}

export const TwelveHourFormat: Story = {
  render: () => <TwelveHourDemo />,
}

export const BoundedWithError: Story = {
  render: () => (
    <div className="max-w-xs pb-64">
      <TimePicker
        label="Support window"
        required
        minTime="08:00"
        maxTime="18:00"
        defaultValue="12:00"
        error="Please select a time within business hours (08:00–18:00)."
      />
    </div>
  ),
}
