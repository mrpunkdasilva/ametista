import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { RangeSlider } from './range-slider'

const meta: Meta<typeof RangeSlider> = {
  title: 'Components/Forms/RangeSlider',
  component: RangeSlider,
  tags: ['autodocs'],
  args: {
    label: 'Price filter',
    defaultValue: [250, 750],
    min: 0,
    max: 1000,
    step: 25,
    formatValue: (value) => `$${value}`,
    showStepControls: true,
    onValueChange: fn(),
  },
  parameters: {
    docs: {
      description: {
        component:
          'Accessible single-thumb or dual-thumb range slider powered by Base UI Slider with 24px+ thumb targets, keyboard navigation, track click support, and optional step buttons.',
      },
    },
  },
}

export default meta

type Story = StoryObj<typeof RangeSlider>

export const DualThumb: Story = {}

export const SingleThumb: Story = {
  args: {
    label: 'Output creativity',
    defaultValue: 60,
    min: 0,
    max: 100,
    step: 10,
    formatValue: (value) => `${value}%`,
    showStepControls: false,
    marks: [
      { value: 0, label: 'Precise' },
      { value: 50, label: 'Balanced' },
      { value: 100, label: 'Creative' },
    ],
  },
}

export const WithError: Story = {
  args: {
    defaultValue: [100, 150],
    error: 'Minimum spread of $100 is required.',
  },
}
