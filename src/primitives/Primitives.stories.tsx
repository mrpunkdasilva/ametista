import type { Meta, StoryObj } from '@storybook/react-vite'
import { Box, Grid, Heading, Inline, Text, ResponsiveLayout, Stack } from './index'

const meta = {
  title: 'Foundation/Primitives/Overview',
  parameters: {
    docs: {
      description: {
        component:
          'Primitives inspired by Mistica. `space`, `padding`, and `columns` accept responsive `{ mobile, tablet, desktop }` values that map to `md:` and `lg:` classes.',
      },
    },
  },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const ResponsiveStack: Story = {
  render: () => (
    <Stack
      space={{ mobile: 2, tablet: 4, desktop: 6 }}
      direction={{ mobile: 'column', desktop: 'row' }}
    >
      <Box padding={3} background="muted" radius="md">
        Item 1
      </Box>
      <Box padding={3} background="muted" radius="md">
        Item 2
      </Box>
      <Box padding={3} background="muted" radius="md">
        Item 3
      </Box>
    </Stack>
  ),
}

export const WrappingInline: Story = {
  render: () => (
    <Inline space={2} verticalSpace={2} className="max-w-sm">
      {['Painkiller', 'Antipyretic', 'Vitamin C', 'Generic'].map((item) => (
        <Box key={item} padding={{ mobile: 2, desktop: 3 }} background="muted" radius="full">
          {item}
        </Box>
      ))}
    </Inline>
  ),
}

export const ResponsiveGrid: Story = {
  render: () => (
    <Grid columns={{ mobile: 1, tablet: 2, desktop: 3 }} space={{ mobile: 2, desktop: 4 }}>
      {[1, 2, 3, 4, 5, 6].map((item) => (
        <Box key={item} padding={4} border radius="md">
          Cell {item}
        </Box>
      ))}
    </Grid>
  ),
}

export const PageLayout: Story = {
  render: () => (
    <ResponsiveLayout padding={{ mobile: 4, desktop: 8 }} className="bg-am-surface-muted">
      <Stack space={4}>
        <Heading level={1} variant="title-2">
          Responsive catalog
        </Heading>
        <Text variant="body-small" color="muted">
          Content adapts to the viewport without relying on JavaScript.
        </Text>
      </Stack>
    </ResponsiveLayout>
  ),
}
