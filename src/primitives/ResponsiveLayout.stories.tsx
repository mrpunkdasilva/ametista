import type { Meta, StoryObj } from '@storybook/react-vite'
import { ResponsiveLayout } from './ResponsiveLayout'
import { Stack } from './Stack'
import { Text } from './Text'

const meta = {
  title: 'Fundação/Primitivos/ResponsiveLayout',
  component: ResponsiveLayout,
  tags: ['autodocs'],
  args: {
    width: 'content',
    className: 'bg-am-surface-muted py-6',
    children: (
      <Stack space={2}>
        <Text as="h2" variant="title-3">
          Layout de página
        </Text>
        <Text variant="body-small" color="muted">
          Adapta largura e espaçamento lateral conforme o viewport.
        </Text>
      </Stack>
    ),
  },
  parameters: {
    docs: {
      description: {
        component:
          'Contêiner de página com largura máxima de conteúdo ou tela cheia e preenchimento lateral responsivo.',
      },
    },
  },
} satisfies Meta<typeof ResponsiveLayout>

export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {}
export const LarguraTotal: Story = { args: { width: 'full' } }
