import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Slider } from './slider'

const meta: Meta<typeof Slider> = {
  title: 'Components/Inputs/Slider',
  component: Slider,
  tags: ['autodocs'],
  args: {
    label: 'Volume',
    defaultValue: 45,
    min: 0,
    max: 100,
    step: 1,
    onValueChange: fn(),
  },
  parameters: {
    docs: {
      description: {
        component:
          'Accessible single-value or range slider built on Base UI with tabular value output, keyboard support, track click, and optional stepper buttons.',
      },
    },
  },
}

export default meta

type Story = StoryObj<typeof Slider>

export const Default: Story = {}

export const FormattedPercentage: Story = {
  args: {
    label: 'Confidence threshold',
    defaultValue: 75,
    formatValue: (value) => `${value}%`,
    showRangeLabels: true,
    hint: 'Minimum confidence required before auto-approving results.',
  },
}

export const WithSteppers: Story = {
  args: {
    label: 'Zoom level',
    defaultValue: 100,
    min: 50,
    max: 200,
    step: 25,
    showSteppers: true,
    formatValue: (value) => `${value}%`,
  },
}

export const Range: Story = {
  args: {
    label: 'Price range',
    defaultValue: [150, 650],
    min: 0,
    max: 1000,
    step: 25,
    thumbLabels: ['Minimum', 'Maximum'],
    formatValue: (value) => `$${value}`,
    showRangeLabels: true,
  },
}

export const Disabled: Story = {
  args: {
    label: 'Rate limit',
    defaultValue: 60,
    disabled: true,
  },
}
