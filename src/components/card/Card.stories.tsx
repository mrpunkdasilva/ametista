import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../button/Button'
import { Card, CardDescription } from './Card'

const meta = {
  title: 'Componentes/Exibição de dados/Card',
  component: Card,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Cartão com partes composáveis. Use um nível de título coerente com a hierarquia da página.',
      },
    },
  },
} satisfies Meta<typeof Card>

export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {
  render: () => (
    <Card className="w-full max-w-sm">
      <Card.Header>
        <Card.Title>Dipirona 500 mg</Card.Title>
        <CardDescription>20 comprimidos · Genérico</CardDescription>
      </Card.Header>
      <Card.Content>
        <p className="text-sm text-am-muted">
          Analgésico e antitérmico. Leia a bula antes de usar.
        </p>
      </Card.Content>
      <Card.Footer>
        <Button variant="secondary" fullWidth>
          Ver detalhes
        </Button>
        <Button fullWidth>Adicionar</Button>
      </Card.Footer>
    </Card>
  ),
}
