import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Box } from '../../primitives'
import { DatePicker, DateRangePicker, type DateRangeValue } from './date-picker'

const meta = {
  title: 'Components/Forms/DatePicker',
  component: DatePicker,
  tags: ['autodocs'],
  args: {
    label: 'Event date',
    placeholder: 'Select a date',
    locale: 'en-US',
  },
  parameters: {
    docs: {
      description: {
        component:
          'Accessible date and date-range picker components with calendar popover navigation, min/max date constraints, clear action, and customizable quick presets.',
      },
    },
  },
} satisfies Meta<typeof DatePicker>

export default meta
type Story = StoryObj<typeof meta>

function SingleDateDemo() {
  const [date, setDate] = useState<string | undefined>('2026-12-16')
  return (
    <Box className="max-w-xs pb-72">
      <DatePicker
        label="Launch date"
        hint="Select the scheduled release date."
        placeholder="Select a date"
        locale="en-US"
        value={date}
        onChange={setDate}
      />
    </Box>
  )
}

export const SingleDate: Story = {
  render: () => <SingleDateDemo />,
}

function DateRangeWithPresetsDemo() {
  const [range, setRange] = useState<DateRangeValue>({
    start: '2026-12-01',
    end: '2026-12-10',
  })
  return (
    <Box className="max-w-sm pb-80">
      <DateRangePicker
        label="Reporting period"
        placeholder="Select date range"
        locale="en-US"
        value={range}
        onChange={setRange}
        presets={[
          {
            id: 'last-7',
            label: 'Last 7 days',
            range: { start: '2026-12-10', end: '2026-12-16' },
          },
          {
            id: 'last-30',
            label: 'Last 30 days',
            range: { start: '2026-11-17', end: '2026-12-16' },
          },
          {
            id: 'this-month',
            label: 'This month',
            range: { start: '2026-12-01', end: '2026-12-16' },
          },
        ]}
      />
    </Box>
  )
}

export const DateRangeWithPresets: Story = {
  render: () => <DateRangeWithPresetsDemo />,
}

export const WithBoundsAndError: Story = {
  render: () => (
    <Box className="max-w-xs pb-72">
      <DatePicker
        label="Delivery deadline"
        required
        minDate="2026-12-10"
        maxDate="2026-12-24"
        defaultValue="2026-12-15"
        error="Please confirm a valid business day."
        locale="en-US"
      />
    </Box>
  ),
}
