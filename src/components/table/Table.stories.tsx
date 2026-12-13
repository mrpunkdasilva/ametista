import type { Meta, StoryObj } from '@storybook/react-vite'
import { Badge } from '../badge/Badge'
import { Table, TableCell, TableHead } from './Table'

const meta = {
  title: 'Componentes/Exibição de dados/Table',
  component: Table,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Tabela semântica com `th scope="col"` e rolagem horizontal no mobile. Use `caption` quando a tabela precisar de título.',
      },
    },
  },
} satisfies Meta<typeof Table>

export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {
  render: () => (
    <Table>
      <caption className="sr-only">Produtos do pedido</caption>
      <Table.Header>
        <Table.Row>
          <TableHead>Produto</TableHead>
          <TableHead>Quantidade</TableHead>
          <TableHead>Status</TableHead>
        </Table.Row>
      </Table.Header>
      <Table.Body>
        <Table.Row>
          <TableCell>Dipirona 500 mg</TableCell>
          <TableCell>2</TableCell>
          <TableCell>
            <Badge tone="success">Em estoque</Badge>
          </TableCell>
        </Table.Row>
        <Table.Row>
          <TableCell>Vitamina C</TableCell>
          <TableCell>1</TableCell>
          <TableCell>
            <Badge tone="warning">Últimas unidades</Badge>
          </TableCell>
        </Table.Row>
      </Table.Body>
    </Table>
  ),
}
