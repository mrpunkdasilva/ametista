import type { Meta, StoryObj } from '@storybook/react-vite'
import { Text } from './Text'

const meta = {
  title: 'Fundação/Primitivos/Text',
  component: Text,
  tags: ['autodocs'],
  args: {
    variant: 'body',
    color: 'foreground',
    children: 'Tipografia semântica do design system Ametista.',
  },
  parameters: {
    docs: {
      description: {
        component:
          'Primitivo tipográfico com variantes de escala, cores semânticas e escolha livre da tag HTML via `as`.',
      },
    },
  },
} satisfies Meta<typeof Text>

export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {}
export const Titulo: Story = {
  args: { as: 'h2', variant: 'title-2', children: 'Título de seção' },
}
export const Sutil: Story = {
  args: { variant: 'body-small', color: 'muted' },
}
