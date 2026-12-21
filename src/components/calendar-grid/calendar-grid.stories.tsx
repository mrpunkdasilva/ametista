import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { fn } from 'storybook/test'
import { CalendarGrid } from './calendar-grid'

const meta = {
  title: 'Components/Data/CalendarGrid',
  component: CalendarGrid,
  tags: ['autodocs'],
  args: {
    defaultMonth: '2026-12',
    defaultValue: '2026-12-16',
    onChange: fn(),
  },
  parameters: {
    docs: {
      description: {
        component:
          'Standalone accessible month calendar grid (`role="grid"`) with roving tabindex and WAI-ARIA arrow, Home/End, and PageUp/PageDown keyboard navigation.',
      },
    },
  },
} satisfies Meta<typeof CalendarGrid>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithConstraintsAndOutsideDays: Story = {
  args: {
    minDate: '2026-12-05',
    maxDate: '2026-12-24',
    showOutsideDays: true,
    weekStartsOn: 1,
  },
}

function ControlledCalendarExample() {
  const [selected, setSelected] = useState('2026-12-16')

  return (
    <div className="flex flex-col gap-3">
      <CalendarGrid value={selected} onChange={setSelected} defaultMonth="2026-12" />
      <p className="text-xs text-am-muted">Selected ISO date: {selected}</p>
    </div>
  )
}

export const Controlled: Story = {
  render: () => <ControlledCalendarExample />,
}
