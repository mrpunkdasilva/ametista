import type { Meta, StoryObj } from '@storybook/react-vite'
import { Check, MoreVertical, Pencil, Sparkles, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { fn } from 'storybook/test'
import { Badge } from '../badge/Badge'
import { Button } from '../button/Button'
import { Checkbox } from '../checkbox/Checkbox'
import { IconButton } from '../icon-button/IconButton'
import { Menu } from '../menu/Menu'
import { Skeleton } from '../skeleton/Skeleton'
import { Table, TableCell, TableHead, type SortDirection } from './Table'

const meta = {
  title: 'Componentes/Exibição de dados/Table',
  component: Table,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Tabela semântica com contêiner rolável acessível por teclado (`role="region"` + `tabIndex={0}`), variantes (`bordered`, `striped`, `default`), densidade (`comfortable`, `compact`), ordenação (`aria-sort`), seleção de linhas e estados vazios/carregamento.',
      },
    },
  },
} satisfies Meta<typeof Table>

export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {
  render: () => (
    <Table variant="bordered" responsive="cards" regionLabel="Produtos do pedido">
      <Table.Caption>Produtos do pedido #1042</Table.Caption>
      <Table.Header>
        <Table.Row>
          <TableHead>Produto</TableHead>
          <TableHead numeric>Qtd.</TableHead>
          <TableHead numeric>Valor</TableHead>
          <TableHead>Status</TableHead>
          <TableHead align="right">Ações</TableHead>
        </Table.Row>
      </Table.Header>
      <Table.Body>
        <Table.Row>
          <TableCell label="Produto">
            <div className="flex flex-col max-sm:items-end">
              <span className="font-medium">Dipirona 500 mg</span>
              <span className="text-xs text-am-muted">SKU: DIP-500</span>
            </div>
          </TableCell>
          <TableCell label="Qtd." numeric>
            2
          </TableCell>
          <TableCell label="Valor" numeric>
            R$ 25,80
          </TableCell>
          <TableCell label="Status">
            <Badge tone="success">Em estoque</Badge>
          </TableCell>
          <TableCell label="Ações" align="right">
            <Menu
              align="end"
              trigger={
                <IconButton
                  label="Ações para Dipirona 500 mg"
                  size="sm"
                  icon={<MoreVertical aria-hidden="true" className="size-4" />}
                />
              }
              items={[
                {
                  id: 'edit',
                  label: 'Editar quantidade',
                  icon: <Pencil aria-hidden="true" className="size-4" />,
                  onSelect: fn(),
                },
                {
                  id: 'remove',
                  label: 'Remover item',
                  icon: <Trash2 aria-hidden="true" className="size-4" />,
                  danger: true,
                  separatorBefore: true,
                  onSelect: fn(),
                },
              ]}
            />
          </TableCell>
        </Table.Row>
        <Table.Row>
          <TableCell label="Produto">
            <div className="flex flex-col max-sm:items-end">
              <span className="font-medium">Vitamina C 1000 mg</span>
              <span className="text-xs text-am-muted">SKU: VIT-1000</span>
            </div>
          </TableCell>
          <TableCell label="Qtd." numeric>
            1
          </TableCell>
          <TableCell label="Valor" numeric>
            R$ 49,90
          </TableCell>
          <TableCell label="Status">
            <Badge tone="warning">Últimas unidades</Badge>
          </TableCell>
          <TableCell label="Ações" align="right">
            <Menu
              align="end"
              trigger={
                <IconButton
                  label="Ações para Vitamina C 1000 mg"
                  size="sm"
                  icon={<MoreVertical aria-hidden="true" className="size-4" />}
                />
              }
              items={[
                {
                  id: 'edit',
                  label: 'Editar quantidade',
                  icon: <Pencil aria-hidden="true" className="size-4" />,
                  onSelect: fn(),
                },
              ]}
            />
          </TableCell>
        </Table.Row>
      </Table.Body>
    </Table>
  ),
}

export const OrdenavelESelecionavel: Story = {
  render: function SortableTableStory() {
    const [sort, setSort] = useState<SortDirection>('asc')
    const [selected, setSelected] = useState<string[]>(['item-1'])

    const rows = [
      { id: 'item-1', name: 'Protetor Solar FPS 60', stock: 42, price: 64.9 },
      { id: 'item-2', name: 'Sérum Ácido Hialurônico', stock: 14, price: 74.9 },
      { id: 'item-3', name: 'Vitamina C 1000 mg', stock: 6, price: 49.9 },
    ].sort((a, b) => (sort === 'asc' ? a.stock - b.stock : b.stock - a.stock))

    const toggleRow = (id: string) => {
      setSelected((prev) =>
        prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
      )
    }

    return (
      <Table variant="striped" regionLabel="Estoque ordenável">
        <Table.Caption srOnly>Estoque com ordenação e seleção</Table.Caption>
        <Table.Header>
          <Table.Row>
            <TableHead className="w-10">Sel.</TableHead>
            <TableHead>Produto</TableHead>
            <TableHead
              numeric
              sortDirection={sort}
              onSort={() => setSort((prev) => (prev === 'asc' ? 'desc' : 'asc'))}
            >
              Estoque
            </TableHead>
            <TableHead numeric>Preço</TableHead>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {rows.map((row) => {
            const isSelected = selected.includes(row.id)
            return (
              <Table.Row key={row.id} selected={isSelected}>
                <TableCell>
                  <Checkbox
                    label={<span className="sr-only">Selecionar {row.name}</span>}
                    checked={isSelected}
                    onChange={() => toggleRow(row.id)}
                  />
                </TableCell>
                <TableCell className="font-medium">{row.name}</TableCell>
                <TableCell numeric>{row.stock} un.</TableCell>
                <TableCell numeric>R$ {row.price.toFixed(2).replace('.', ',')}</TableCell>
              </Table.Row>
            )
          })}
        </Table.Body>
      </Table>
    )
  },
}

export const AuditoriaDeIA: Story = {
  render: () => (
    <Table variant="bordered" density="compact" regionLabel="Sugestões de reposição por IA">
      <Table.Caption>Sugestões de reposição geradas por IA</Table.Caption>
      <Table.Header>
        <Table.Row>
          <TableHead>Item</TableHead>
          <TableHead>Confiança / Fontes</TableHead>
          <TableHead numeric>Sugestão</TableHead>
          <TableHead align="right">Auditoria</TableHead>
        </Table.Row>
      </Table.Header>
      <Table.Body>
        <Table.Row>
          <TableCell className="font-medium">Vitamina C 1000 mg</TableCell>
          <TableCell>
            <Badge tone="primary">
              <Sparkles aria-hidden="true" className="size-3.5" />
              Alta · 3 fontes
            </Badge>
          </TableCell>
          <TableCell numeric>+120 un.</TableCell>
          <TableCell align="right">
            <div className="inline-flex items-center gap-1.5">
              <Button size="sm" startIcon={<Check aria-hidden="true" className="size-3.5" />}>
                Aprovar
              </Button>
              <Button size="sm" variant="tertiary">
                Editar
              </Button>
            </div>
          </TableCell>
        </Table.Row>
        <Table.Row>
          <TableCell className="font-medium">Dipirona 500 mg</TableCell>
          <TableCell>
            <Badge tone="warning">Média · 1 fonte</Badge>
          </TableCell>
          <TableCell numeric>+60 un.</TableCell>
          <TableCell align="right">
            <div className="inline-flex items-center gap-1.5">
              <Button size="sm" startIcon={<Check aria-hidden="true" className="size-3.5" />}>
                Aprovar
              </Button>
              <Button size="sm" variant="tertiary">
                Editar
              </Button>
            </div>
          </TableCell>
        </Table.Row>
      </Table.Body>
    </Table>
  ),
}

export const CarregandoEVazia: Story = {
  render: () => (
    <div className="flex flex-col gap-6">
      <Table variant="bordered" regionLabel="Carregando pedidos" aria-busy="true">
        <Table.Header>
          <Table.Row>
            <TableHead>Produto</TableHead>
            <TableHead numeric>Quantidade</TableHead>
            <TableHead>Status</TableHead>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {[0, 1, 2].map((row) => (
            <Table.Row key={row}>
              <TableCell>
                <Skeleton width="65%" height={16} />
              </TableCell>
              <TableCell numeric>
                <Skeleton width={40} height={16} className="ml-auto" />
              </TableCell>
              <TableCell>
                <Skeleton width={90} height={22} />
              </TableCell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>

      <Table variant="bordered" regionLabel="Tabela sem resultados">
        <Table.Header>
          <Table.Row>
            <TableHead>Produto</TableHead>
            <TableHead numeric>Quantidade</TableHead>
            <TableHead>Status</TableHead>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          <Table.Empty
            colSpan={3}
            title="Nenhum item encontrado"
            description="Ajuste os filtros ou adicione um novo produto para começar."
            action={
              <Button size="sm" variant="secondary">
                Limpar filtros
              </Button>
            }
          />
        </Table.Body>
      </Table>
    </div>
  ),
}
