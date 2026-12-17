import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { Button } from '../button/button'
import { DataTable, type DataTableColumn } from './data-table'

interface Product {
  id: string
  name: string
  price: number
  stock: number
}

const sampleProducts: Product[] = [
  { id: 'p1', name: 'Dipirona 500 mg', price: 12.5, stock: 40 },
  { id: 'p2', name: 'Amoxicilina 875 mg', price: 42.0, stock: 12 },
  { id: 'p3', name: 'Vitamina C 1 g', price: 28.9, stock: 85 },
  { id: 'p4', name: 'Ibuprofeno 400 mg', price: 18.0, stock: 5 },
  { id: 'p5', name: 'Omeprazol 20 mg', price: 22.5, stock: 30 },
]

const columns: DataTableColumn<Product>[] = [
  { key: 'name', header: 'Produto', sortable: true },
  {
    key: 'price',
    header: 'Preço',
    sortable: true,
    numeric: true,
    cell: (row) => `R$ ${row.price.toFixed(2)}`,
  },
  {
    key: 'stock',
    header: 'Estoque',
    sortable: true,
    numeric: true,
  },
]

describe('DataTable', () => {
  it('ordena colunas em ordem crescente, decrescente e restaura a ordem original', async () => {
    const user = userEvent.setup()
    const onSortChange = vi.fn()

    render(
      <DataTable
        data={sampleProducts.slice(0, 3)}
        columns={columns}
        onSortChange={onSortChange}
      />,
    )

    const getFirstRowName = () => {
      const rows = screen.getAllByRole('row')
      return rows[1].textContent
    }

    expect(getFirstRowName()).toContain('Dipirona')

    const sortButton = screen.getByRole('button', { name: 'Produto' })
    await user.click(sortButton)
    expect(onSortChange).toHaveBeenLastCalledWith({ key: 'name', direction: 'asc' })
    expect(screen.getByRole('columnheader', { name: 'Produto' })).toHaveAttribute(
      'aria-sort',
      'ascending',
    )
    expect(getFirstRowName()).toContain('Amoxicilina')

    await user.click(sortButton)
    expect(onSortChange).toHaveBeenLastCalledWith({ key: 'name', direction: 'desc' })
    expect(screen.getByRole('columnheader', { name: 'Produto' })).toHaveAttribute(
      'aria-sort',
      'descending',
    )
    expect(getFirstRowName()).toContain('Vitamina C')

    await user.click(sortButton)
    expect(onSortChange).toHaveBeenLastCalledWith(null)
    expect(screen.getByRole('columnheader', { name: 'Produto' })).toHaveAttribute(
      'aria-sort',
      'none',
    )
    expect(getFirstRowName()).toContain('Dipirona')
  })

  it('pagina os registros e navega entre páginas', async () => {
    const user = userEvent.setup()
    const onPageChange = vi.fn()

    render(
      <DataTable
        data={sampleProducts}
        columns={columns}
        pageSize={2}
        onPageChange={onPageChange}
      />,
    )

    expect(screen.getByText('Mostrando 1–2 de 5')).toBeInTheDocument()
    expect(screen.getByText('Dipirona 500 mg')).toBeInTheDocument()
    expect(screen.getByText('Amoxicilina 875 mg')).toBeInTheDocument()
    expect(screen.queryByText('Vitamina C 1 g')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Página 2' }))
    expect(onPageChange).toHaveBeenCalledWith(2)
    expect(screen.getByText('Mostrando 3–4 de 5')).toBeInTheDocument()
    expect(screen.getByText('Vitamina C 1 g')).toBeInTheDocument()
    expect(screen.getByText('Ibuprofeno 400 mg')).toBeInTheDocument()
  })

  it('permite seleção em lote por linha, selecionar todos e barra de ações', async () => {
    const user = userEvent.setup()
    const onSelectionChange = vi.fn()
    const onArchive = vi.fn()

    render(
      <DataTable
        data={sampleProducts.slice(0, 3)}
        columns={columns}
        selectable
        onSelectionChange={onSelectionChange}
        batchActions={(ids) => (
          <Button size="sm" onClick={() => onArchive(ids)}>
            Arquivar
          </Button>
        )}
      />,
    )

    const selectRow1 = screen.getByRole('checkbox', { name: 'Selecionar linha p1' })
    await user.click(selectRow1)
    expect(onSelectionChange).toHaveBeenLastCalledWith(['p1'])
    expect(screen.getByText('1 item selecionado')).toBeInTheDocument()

    const selectAll = screen.getByRole('checkbox', {
      name: 'Selecionar todas as linhas',
    }) as HTMLInputElement
    expect(selectAll.indeterminate).toBe(true)

    await user.click(selectAll)
    expect(onSelectionChange).toHaveBeenLastCalledWith(['p1', 'p2', 'p3'])
    expect(screen.getByText('3 itens selecionados')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Arquivar' }))
    expect(onArchive).toHaveBeenCalledWith(['p1', 'p2', 'p3'])

    await user.click(selectAll)
    expect(onSelectionChange).toHaveBeenLastCalledWith([])
    expect(screen.queryByRole('button', { name: 'Arquivar' })).not.toBeInTheDocument()
  })

  it('aplica classes de coluna fixa à esquerda e à direita', () => {
    const stickyColumns: DataTableColumn<Product>[] = [
      { key: 'name', header: 'Produto', sticky: 'left' },
      { key: 'price', header: 'Preço', numeric: true },
      { key: 'stock', header: 'Estoque', numeric: true, sticky: 'right' },
    ]

    render(<DataTable data={sampleProducts.slice(0, 2)} columns={stickyColumns} />)

    const leftHeader = screen.getByRole('columnheader', { name: 'Produto' })
    const rightHeader = screen.getByRole('columnheader', { name: 'Estoque' })

    expect(leftHeader).toHaveClass('sticky', 'left-0')
    expect(rightHeader).toHaveClass('sticky', 'right-0')
  })

  it('renderiza linhas de esqueleto durante o carregamento', () => {
    render(<DataTable data={[]} columns={columns} loading loadingRows={3} />)

    const table = screen.getByRole('table')
    expect(table).toHaveAttribute('aria-busy', 'true')
    // 1 header row + 3 skeleton body rows
    expect(screen.getAllByRole('row')).toHaveLength(4)
  })

  it('renderiza estado vazio com título, descrição e ação', () => {
    render(
      <DataTable
        data={[]}
        columns={columns}
        emptyTitle="Nenhum produto encontrado"
        emptyDescription="Cadastre um novo item para começar."
        emptyAction={<Button>Novo produto</Button>}
      />,
    )

    expect(screen.getByRole('heading', { name: 'Nenhum produto encontrado' })).toBeInTheDocument()
    expect(screen.getByText('Cadastre um novo item para começar.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Novo produto' })).toBeInTheDocument()
  })

  it('não possui violações de acessibilidade (axe-core)', async () => {
    const { container } = render(
      <DataTable
        data={sampleProducts}
        columns={columns}
        caption="Catálogo de medicamentos"
        regionLabel="Tabela de catálogo"
        selectable
        defaultSelectedIds={['p1']}
        pageSize={3}
        batchActions={() => <Button size="sm">Exportar</Button>}
      />,
    )

    await expectNoA11yViolations(container)
  })
})
