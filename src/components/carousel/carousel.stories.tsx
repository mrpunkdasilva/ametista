import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { BankCard3D } from '../../sections/banking/bank-card-3d'
import { MedicationCard } from '../../sections/pharmacy/medication-card'
import { Card } from '../card/card'
import { Carousel } from './carousel'
import { MediaGallery } from './media-gallery'
import { ParallaxCarousel } from './parallax-carousel'
import { StoryCarousel } from './story-carousel'

const meta: Meta<typeof Carousel> = {
  title: 'Components/Data Display/Carousel',
  component: Carousel,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Accessible horizontal carousel (`Carousel`), story-format highlights (`StoryCarousel`), and media gallery with thumbnails (`MediaGallery`).',
      },
    },
  },
}

export default meta

type Story = StoryObj<typeof Carousel>

const sampleSlides = [
  <Card key="1" variant="filled" className="p-8">
    <h2 className="text-lg font-semibold text-am-foreground">Semantic tokens</h2>
    <p className="mt-2 text-sm text-am-muted">
      Native multi-theme support without rewriting component classes.
    </p>
  </Card>,
  <Card key="2" variant="filled" className="p-8">
    <h2 className="text-lg font-semibold text-am-foreground">WCAG 2.2 AA Accessibility</h2>
    <p className="mt-2 text-sm text-am-muted">
      Keyboard navigation, descriptive labels, and visible focus across all controls.
    </p>
  </Card>,
  <Card key="3" variant="filled" className="p-8">
    <h2 className="text-lg font-semibold text-am-foreground">Composite components</h2>
    <p className="mt-2 text-sm text-am-muted">
      Build complete marketing, dashboard, and e-commerce sections in minutes.
    </p>
  </Card>,
]

export const Default: Story = {
  render: () => (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <Carousel items={sampleSlides} ariaLabel="System highlights" />
    </div>
  ),
}

function StoryCarouselDemo() {
  const [activeId, setActiveId] = useState('1')
  const items = [
    { id: '1', title: 'Release', subtitle: 'v0.3', badge: 'New' },
    { id: '2', title: 'Tokens', subtitle: 'Colors & radius' },
    { id: '3', title: 'Forms', subtitle: 'Validation' },
    { id: '4', title: 'Navigation', subtitle: 'Menus & routes' },
    { id: '5', title: 'Marketing', subtitle: 'Conversion' },
  ].map((item) => ({
    ...item,
    active: item.id === activeId,
    onSelect: () => setActiveId(item.id),
  }))

  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <StoryCarousel items={items} />
    </div>
  )
}

export const Stories: Story = {
  render: () => <StoryCarouselDemo />,
}

const sampleImages = [
  {
    id: 'img-1',
    src: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=900&q=80',
    alt: 'Code editor with syntax highlighting',
    caption: 'Dark theme editor with syntax highlighting',
  },
  {
    id: 'img-2',
    src: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=900&q=80',
    alt: 'Laptop displaying a web application',
    caption: 'Responsive application in a workspace environment',
  },
  {
    id: 'img-3',
    src: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=900&q=80',
    alt: 'Desk with computer and monitor',
    caption: 'Design and engineering workstation',
  },
]

export const MediaGalleryStory: Story = {
  render: () => (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <MediaGallery images={sampleImages} allowDownload />
    </div>
  ),
}

const demoCards = [
  <div
    key="1"
    className="flex h-52 w-full flex-col justify-between rounded-am-lg border border-am-border bg-am-surface p-6 shadow-am-md"
  >
    <span className="text-xs font-semibold uppercase text-am-primary">Layer 01</span>
    <p className="text-lg font-bold text-am-foreground">Semantic Tokens</p>
  </div>,
  <div
    key="2"
    className="flex h-52 w-full flex-col justify-between rounded-am-lg border border-am-primary bg-am-primary p-6 text-am-primary-fg shadow-am-md"
  >
    <span className="text-xs font-semibold uppercase opacity-80">Layer 02</span>
    <p className="text-lg font-bold">Parallax Overlay</p>
  </div>,
  <div
    key="3"
    className="flex h-52 w-full flex-col justify-between rounded-am-lg border border-am-border bg-am-surface-muted p-6 shadow-am-md"
  >
    <span className="text-xs font-semibold uppercase text-am-primary">Layer 03</span>
    <p className="text-lg font-bold text-am-foreground">AA Accessibility</p>
  </div>,
  <div
    key="4"
    className="flex h-52 w-full flex-col justify-between rounded-am-lg border border-am-border bg-am-secondary p-6 text-am-secondary-fg shadow-am-md"
  >
    <span className="text-xs font-semibold uppercase opacity-80">Layer 04</span>
    <p className="text-lg font-bold">Fluid Motion</p>
  </div>,
]

export const ParallaxOverlay: Story = {
  render: () => (
    <div className="mx-auto max-w-4xl py-6">
      <ParallaxCarousel defaultIndex={1} items={demoCards} />
    </div>
  ),
}

export const Coverflow3D: Story = {
  render: () => (
    <div className="mx-auto max-w-4xl py-6">
      <ParallaxCarousel variant="coverflow" defaultIndex={1} items={demoCards} />
    </div>
  ),
}

export const StackedDeck: Story = {
  render: () => (
    <div className="mx-auto max-w-4xl py-6">
      <ParallaxCarousel variant="deck" indicators="numbers" items={demoCards} />
    </div>
  ),
}

export const FloatingTilt: Story = {
  render: () => (
    <div className="mx-auto max-w-4xl py-6">
      <ParallaxCarousel variant="tilt" defaultIndex={1} items={demoCards} />
    </div>
  ),
}

export const VerticalDeck: Story = {
  render: () => (
    <div className="mx-auto max-w-4xl py-6">
      <ParallaxCarousel variant="vertical" defaultIndex={1} items={demoCards} />
    </div>
  ),
}

export const CrossFadeWithBars: Story = {
  render: () => (
    <div className="mx-auto max-w-4xl py-6">
      <ParallaxCarousel variant="fade" indicators="bars" items={demoCards} />
    </div>
  ),
}

export const EditorialWithProgress: Story = {
  render: () => (
    <div className="mx-auto max-w-4xl py-6">
      <ParallaxCarousel
        variant="minimal"
        indicators="progress"
        defaultIndex={1}
        items={demoCards}
      />
    </div>
  ),
}

export const NumberedCards: Story = {
  render: () => (
    <div className="mx-auto max-w-4xl py-6">
      <ParallaxCarousel variant="cards" indicators="numbers" defaultIndex={1} items={demoCards} />
    </div>
  ),
}

export const AutoplayWithPause: Story = {
  render: () => (
    <div className="mx-auto max-w-4xl py-6">
      <ParallaxCarousel variant="parallax" autoPlay autoPlayInterval={3000} items={demoCards} />
    </div>
  ),
}

export const BankWalletParallax: Story = {
  render: () => (
    <div className="mx-auto max-w-4xl py-6">
      <ParallaxCarousel
        variant="coverflow"
        defaultIndex={1}
        items={[
          <BankCard3D
            key="b1"
            holderName="MARY OLIVER"
            last4="4821"
            expiry="08/29"
            brand="mastercard"
            type="Crédito"
            variant="primary"
          />,
          <BankCard3D
            key="b2"
            holderName="MARY OLIVER"
            last4="9014"
            expiry="11/28"
            brand="visa"
            type="Virtual"
            variant="gradient"
          />,
          <BankCard3D
            key="b3"
            holderName="MARY OLIVER"
            last4="7720"
            expiry="05/30"
            brand="elo"
            type="Débito"
            variant="platinum"
          />,
        ]}
      />
    </div>
  ),
}

export const MedicationShowcase: Story = {
  render: () => (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <ParallaxCarousel
        variant="cards"
        indicators="bars"
        size="lg"
        defaultIndex={1}
        items={[
          <MedicationCard
            key="m1"
            name="Acetaminophen 500mg"
            dosage="20 tablets"
            category="Genérico"
            prescription="none"
            price="$12.90"
          />,
          <MedicationCard
            key="m2"
            name="Vitamin D3"
            dosage="30 capsules"
            category="Referência"
            prescription="none"
            price="$44.90"
          />,
          <MedicationCard
            key="m3"
            name="Losartan 50mg"
            dosage="30 tablets"
            category="Genérico"
            prescription="continuous"
            price="$19.90"
          />,
        ]}
      />
    </div>
  ),
}
