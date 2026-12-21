import type { Meta, StoryObj } from '@storybook/react-vite'
import { AspectRatio } from './aspect-ratio'

const sampleSvgDataUrl =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#6d28d9"/><stop offset="100%" stop-color="#2563eb"/></linearGradient></defs><rect width="800" height="450" fill="url(#g)"/><circle cx="400" cy="225" r="90" fill="#ffffff" fill-opacity="0.2"/></svg>`,
  )

const meta = {
  title: 'Components/Layout/AspectRatio',
  component: AspectRatio,
  tags: ['autodocs'],
  args: {
    ratio: '16/9',
    radius: 'md',
    background: 'muted',
    objectFit: 'cover',
  },
  parameters: {
    docs: {
      description: {
        component:
          'CLS-safe media container that reserves intrinsic aspect ratio space before images, videos, or embeds paint.',
      },
    },
  },
} satisfies Meta<typeof AspectRatio>

export default meta
type Story = StoryObj<typeof meta>

export const Widescreen: Story = {
  render: (args) => (
    <div className="max-w-lg">
      <AspectRatio {...args}>
        <img src={sampleSvgDataUrl} alt="Abstract purple and blue gradient illustration" />
      </AspectRatio>
    </div>
  ),
}

export const Square: Story = {
  args: {
    ratio: '1/1',
    radius: 'lg',
  },
  render: (args) => (
    <div className="max-w-xs">
      <AspectRatio {...args}>
        <img src={sampleSvgDataUrl} alt="Square gradient preview" />
      </AspectRatio>
    </div>
  ),
}

export const Portrait: Story = {
  args: {
    ratio: '4/5',
  },
  render: (args) => (
    <div className="max-w-xs">
      <AspectRatio {...args}>
        <img src={sampleSvgDataUrl} alt="Portrait media frame" />
      </AspectRatio>
    </div>
  ),
}
