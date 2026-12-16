import type { Meta, StoryObj } from '@storybook/react-vite'
import { Badge } from '../components/badge/badge'
import { Button } from '../components/button/button'
import { Box, Grid, Heading, Inline, Stack, Text } from '../primitives'
import { ThemeProvider } from './ThemeProvider'
import { skinLabels, skins } from './skins'

const meta = {
  title: 'Foundation/Theme & Skins',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'CSS tokens switched via `data-skin`. Use the Storybook "Skin" toolbar to toggle any story across light, dark, domain-specific, and high-contrast themes.',
      },
    },
  },
} satisfies Meta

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
