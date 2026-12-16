import type { Meta, StoryObj } from '@storybook/react-vite'
import { Box } from './box.primitives'

const meta = {
  title: 'Foundation/Primitives/Box',
  component: Box,
  tags: ['autodocs'],
  args: {
    padding: 4,
    background: 'muted',
    radius: 'md',
    border: true,
    children: 'Content inside a structural Box.',
  },
  parameters: {
    docs: {
      description: {
        component:
          'Basic structural building block of the design system supporting semantic tags (`as`), responsive padding, border, radius, and token-based backgrounds.',
      },
    },
  },
} satisfies Meta<typeof Box>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const HighlightedSurface: Story = {
  args: { background: 'primary', border: false, radius: 'lg', padding: 6 },
}

export const BackgroundImageWithShadow: Story = {
  args: {
    backgroundImage:
      'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80',
    backgroundOverlay: 'gradient',
    border: false,
    radius: 'lg',
    padding: 8,
    className: 'min-h-64 flex flex-col justify-end text-white',
    children: 'Readable headline and copy over a shaded background image.',
  },
}
