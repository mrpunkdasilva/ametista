import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { ImageGallery, type ImageGalleryItem } from './image-gallery'

const createSvgDataUri = (title: string, bg: string, fg: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600"><rect width="800" height="600" fill="${bg}"/><circle cx="620" cy="140" r="80" fill="${fg}" opacity="0.22"/><text x="48" y="520" font-family="system-ui, sans-serif" font-size="40" font-weight="700" fill="${fg}">${title}</text></svg>`,
  )}`

const storyImages: ImageGalleryItem[] = [
  {
    id: '1',
    src: createSvgDataUri('Ametista Light', '#f6f4fb', '#4c1d95'),
    alt: 'Ametista light theme preview',
    caption: 'Default Ametista surface tokens',
    width: 800,
    height: 600,
  },
  {
    id: '2',
    src: createSvgDataUri('Midnight Dark', '#0b0f19', '#818cf8'),
    alt: 'Midnight dark theme preview',
    caption: 'Midnight indigo dark skin',
    width: 800,
    height: 600,
  },
  {
    id: '3',
    src: createSvgDataUri('Esmeralda Mint', '#eaf7f2', '#047857'),
    alt: 'Esmeralda theme preview',
    caption: 'Esmeralda natural contrast skin',
    width: 800,
    height: 600,
  },
  {
    id: '4',
    src: createSvgDataUri('Quartzo Warm', '#f7f0e6', '#c2410c'),
    alt: 'Quartzo theme preview',
    caption: 'Quartzo warm editorial skin',
    width: 800,
    height: 600,
  },
]

const meta = {
  title: 'Components/Data Display/ImageGallery',
  component: ImageGallery,
  tags: ['autodocs'],
  args: {
    images: storyImages,
    columns: 2,
    aspectRatio: '4/3',
    showCaptions: true,
    priorityFirst: true,
    onSelect: fn(),
    onOpenChange: fn(),
  },
  parameters: {
    docs: {
      description: {
        component:
          'CLS-safe responsive image gallery with intrinsic aspect-ratio reservation, lazy off-LCP loading, and a WCAG 2.2 AA keyboard-accessible lightbox.',
      },
    },
  },
} satisfies Meta<typeof ImageGallery>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const ThreeColumnsSquare: Story = {
  args: {
    columns: 3,
    aspectRatio: '1/1',
    showCaptions: false,
  },
}

export const LightboxOpen: Story = {
  tags: ['!autodocs'],
  args: {
    defaultOpen: true,
    defaultIndex: 1,
  },
}
