import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Box } from '../../primitives'
import { DateRangePicker, type DateRangeValue } from './date-range-picker'

const meta = {
  title: 'Components/Forms/DateRangePicker',
  component: DateRangePicker,
  tags: ['autodocs'],
  args: {
    label: 'Reporting period',
    locale: 'en-US',
    placeholder: 'Select date range',
  },
  parameters: {
    docs: {
      description: {
        component:
          'Accessible start/end date range selector with semantic calendar grid, keyboard arrow navigation, quick presets, min/max constraints, and polite screen-reader range announcements.',
      },
    },
  },
} satisfies Meta<typeof DateRangePicker>

export default meta
type Story = StoryObj<typeof meta>

function InteractiveDemo() {
  const [range, setRange] = useState<DateRangeValue>({
    start: '2026-12-05',
    end: '2026-12-14',
  })

  return (
    <Box className="max-w-sm pb-80">
      <DateRangePicker
        label="Billing period"
        hint="Use arrow keys to navigate calendar days."
        value={range}
        onChange={setRange}
        presets={[
          {
            id: 'last-7',
            label: 'Last 7 days',
            range: { start: '2026-12-13', end: '2026-12-19' },
          },
          {
            id: 'last-30',
            label: 'Last 30 days',
            range: { start: '2026-11-20', end: '2026-12-19' },
          },
          {
            id: 'december',
            label: 'December 2026',
            range: { start: '2026-12-01', end: '2026-12-31' },
          },
        ]}
      />
    </Box>
  )
}

export const Default: Story = {
  render: () => <InteractiveDemo />,
}

export const WithoutPresets: Story = {
  render: () => (
    <Box className="max-w-xs pb-80">
      <DateRangePicker
        label="Check-in and check-out"
        presets={[]}
        minDate="2026-12-01"
        maxDate="2026-12-31"
      />
    </Box>
  ),
}

export const WithError: Story = {
  render: () => (
    <Box className="max-w-xs pb-80">
      <DateRangePicker
        label="Audit range"
        required
        defaultValue={{ start: '2026-12-01', end: '2026-12-10' }}
        error="Audit period cannot exceed 7 days."
      />
    </Box>
  ),
}
