import type { Meta, StoryObj } from '@storybook/react-vite'
import { Pagination } from './Pagination'

const meta = {
  title: 'Componentes/Navegação/Pagination',
  component: Pagination,
  tags: ['autodocs'],
  args: { totalPages: 8 },
  parameters: {
    docs: {
      description: {
        component:
          'Navegação com `nav` rotulado, página atual por `aria-current` e indicador textual no mobile (onde a lista numérica é ocultada).',
      },
    },
  },
} satisfies Meta<typeof Pagination>

export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {}
export const UltimaPagina: Story = { args: { defaultPage: 8 } }
