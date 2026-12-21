import type { Meta, StoryObj } from '@storybook/react-vite'
import { Badge } from '../components/badge/badge'
import { Button } from '../components/button/button'
import { Box, Grid, Heading, Inline, Stack, Text } from '../primitives'
import { ThemeProvider } from './ThemeProvider'
import { skinLabels, skins } from './skins'
import type { BrandPreset, FontPreset } from './tokens'

const meta = {
  title: 'Foundation/Theme & Skins',
  component: ThemeProvider,
  tags: ['autodocs'],
  args: {
    children: null,
  },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'CSS tokens switched via `data-skin`, industry `brand` presets (`pharmacy`, `grocery`, `burger`, `fashion`, `fintech`, `tech`), and white-label `tokens` overrides. Use the Storybook "Skin" toolbar to preview any story across all 13 skins.',
      },
    },
  },
} satisfies Meta<typeof ThemeProvider>

export default meta
type Story = StoryObj<typeof meta>

export const AllSkins: Story = {
  render: () => (
    <Grid columns={{ mobile: 1, tablet: 2, desktop: 3 }} space={4} className="w-full p-4">
      {skins.map((skin) => (
        <ThemeProvider
          key={skin}
          skin={skin}
          className="rounded-am-lg border border-am-border p-5 shadow-am-sm"
        >
          <Stack space={4}>
            <Inline space={2} align="center" className="justify-between">
              <Heading level={3} variant="body" className="font-semibold">
                {skinLabels[skin]}
              </Heading>
              <Badge tone="primary">{skin}</Badge>
            </Inline>

            <Box padding={3} background="muted" radius="md" border>
              <Text variant="body-small" color="muted">
                Surface & text tokens with WCAG AA contrast.
              </Text>
            </Box>

            <Inline space={2}>
              <Button size="sm">Primary</Button>
              <Button size="sm" variant="secondary">
                Secondary
              </Button>
            </Inline>
          </Stack>
        </ThemeProvider>
      ))}
    </Grid>
  ),
}

export const CompactDensity: Story = {
  render: () => (
    <ThemeProvider density="compact" className="flex w-full flex-wrap items-center gap-3 p-6">
      <Button>Compact</Button>
      <Button variant="secondary">Secondary</Button>
    </ThemeProvider>
  ),
}

const storeExamples: Array<{ brand: BrandPreset; title: string; subtitle: string; cta: string }> = [
  {
    brand: 'pharmacy',
    title: 'Central Pharmacy',
    subtitle: '24h delivery and prescription checkout',
    cta: 'Order meds',
  },
  {
    brand: 'grocery',
    title: 'Fresh Market',
    subtitle: 'Organic produce and weekly groceries',
    cta: 'Shop basket',
  },
  {
    brand: 'burger',
    title: 'Smokehouse Burger',
    subtitle: 'Artisan smash burgers & combo deals',
    cta: 'Order now',
  },
  {
    brand: 'fashion',
    title: 'Atelier Studio',
    subtitle: 'Minimalist capsule wardrobe',
    cta: 'Explore lookbook',
  },
]

export const MultiBrandStorefronts: Story = {
  render: () => (
    <Grid columns={{ mobile: 1, tablet: 2 }} space={4} className="w-full p-4">
      {storeExamples.map((store) => (
        <ThemeProvider
          key={store.brand}
          brand={store.brand}
          className="rounded-am-lg border border-am-border p-5 shadow-am-sm"
        >
          <Stack space={3}>
            <Inline space={2} align="center" className="justify-between">
              <Heading level={3} variant="body" className="font-semibold">
                {store.title}
              </Heading>
              <Badge tone="primary">{store.brand}</Badge>
            </Inline>
            <Text variant="body-small" color="muted">
              {store.subtitle}
            </Text>
            <Inline space={2}>
              <Button size="sm">{store.cta}</Button>
              <Button size="sm" variant="secondary">
                View menu
              </Button>
            </Inline>
          </Stack>
        </ThemeProvider>
      ))}
    </Grid>
  ),
}

const fontExamples: Array<{ font: FontPreset; title: string; sample: string }> = [
  { font: 'inter', title: 'Inter (Default)', sample: 'Balanced UI & dashboard readability.' },
  {
    font: 'plus-jakarta',
    title: 'Plus Jakarta Sans',
    sample: 'Friendly modern storefront & food delivery.',
  },
  { font: 'dm-sans', title: 'DM Sans', sample: 'Crisp clinical & healthcare typography.' },
  {
    font: 'editorial',
    title: 'Editorial (Playfair + Inter)',
    sample: 'High-contrast serif display headings.',
  },
  { font: 'system', title: 'System UI', sample: 'Zero-webfont native OS typography.' },
  { font: 'mono', title: 'JetBrains Mono', sample: 'Technical AI, developer & code interfaces.' },
]

export const FontPresets: Story = {
  render: () => (
    <Grid columns={{ mobile: 1, tablet: 2, desktop: 3 }} space={4} className="w-full p-4">
      {fontExamples.map((item) => (
        <ThemeProvider
          key={item.font}
          font={item.font}
          className="rounded-am-lg border border-am-border p-5 shadow-am-sm"
        >
          <Stack space={2}>
            <Badge tone="neutral">{item.font}</Badge>
            <Heading level={3} variant="title-3">
              {item.title}
            </Heading>
            <Text variant="body-small" color="muted">
              {item.sample}
            </Text>
          </Stack>
        </ThemeProvider>
      ))}
    </Grid>
  ),
}
