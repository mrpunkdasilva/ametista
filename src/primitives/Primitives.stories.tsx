import type { Meta, StoryObj } from '@storybook/react-vite'
import { Box } from './Box'
import { Grid } from './Grid'
import { Inline } from './Inline'
import { ResponsiveLayout } from './ResponsiveLayout'
import { Stack } from './Stack'
import { Text } from './Text'

const meta = {
  title: 'Fundação/Primitivos/Visão geral',
  parameters: {
    docs: {
      description: {
        component:
          'Primitivos inspirados no Mistica. `space`, `padding` e `columns` aceitam valores responsivos `{ mobile, tablet, desktop }`, que viram classes `md:` e `lg:`.',
      },
    },
  },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const StackResponsivo: Story = {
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

export const InlineComQuebra: Story = {
  render: () => (
    <Inline space={2} verticalSpace={2} className="max-w-sm">
      {['Analgésico', 'Antitérmico', 'Vitamina C', 'Genérico'].map((item) => (
        <Box key={item} padding={{ mobile: 2, desktop: 3 }} background="muted" radius="full">
          {item}
        </Box>
      ))}
    </Inline>
  ),
}

export const GridResponsivo: Story = {
  render: () => (
    <Grid columns={{ mobile: 1, tablet: 2, desktop: 3 }} space={{ mobile: 2, desktop: 4 }}>
      {[1, 2, 3, 4, 5, 6].map((item) => (
        <Box key={item} padding={4} border radius="md">
          Célula {item}
        </Box>
      ))}
    </Grid>
  ),
}

export const LayoutDePagina: Story = {
  render: () => (
    <ResponsiveLayout padding={{ mobile: 4, desktop: 8 }} className="bg-am-surface-muted">
      <Stack space={4}>
        <Text as="h1" variant="title-2">
          Catálogo responsivo
        </Text>
        <Text variant="body-small" color="muted">
          O conteúdo acompanha o viewport sem depender de JavaScript.
        </Text>
      </Stack>
    </ResponsiveLayout>
  ),
}
