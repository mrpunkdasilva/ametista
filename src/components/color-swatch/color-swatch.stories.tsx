import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { fn } from 'storybook/test'
import { ColorSwatch, type ColorSwatchOption } from './color-swatch'

const themeColors: readonly ColorSwatchOption[] = [
  { value: 'amethyst', label: 'Amethyst', color: '#6d28d9' },
  { value: 'sapphire', label: 'Sapphire', color: '#1d4ed8' },
  { value: 'emerald', label: 'Emerald', color: '#047857' },
  { value: 'amber', label: 'Amber', color: '#f59e0b' },
  { value: 'white', label: 'Snow White', color: '#ffffff' },
  { value: 'obsidian', label: 'Obsidian', color: '#0d0d10' },
]

const meta = {
  title: 'Components/Forms/ColorSwatch',
  component: ColorSwatch,
  tags: ['autodocs'],
  args: {
    label: 'Accent color',
    options: themeColors,
    defaultValue: 'amethyst',
    onValueChange: fn(),
  },
  parameters: {
    docs: {
      description: {
        component:
          'Accessible color swatch selector with native radio-group semantics, contrast-safe inner/outer borders for light and dark colors, and automatic WCAG relative-luminance checkmark contrast.',
      },
    },
  },
} satisfies Meta<typeof ColorSwatch>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const RoundedWithVisibleLabels: Story = {
  args: {
    shape: 'rounded',
    size: 'lg',
    showOptionLabels: true,
    defaultValue: 'white',
    hint: 'Notice how light and dark swatches remain distinguishable against any surface.',
  },
}

export const WithError: Story = {
  args: {
    defaultValue: '',
    error: 'Choose an accent color before saving your theme.',
  },
}

function ControlledDemo() {
  const [selected, setSelected] = useState('emerald')
  return (
    <ColorSwatch
      label="Workspace badge color"
      options={themeColors}
      value={selected}
      onValueChange={setSelected}
      shape="square"
    />
  )
}

export const Controlled: Story = {
  render: () => <ControlledDemo />,
}
