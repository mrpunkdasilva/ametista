import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Table } from './Table'

describe('Table', () => {
  it('expõe região rolável acessível, ordenação e seleção de linha', async () => {
    const user = userEvent.setup()
    const onSort = vi.fn()

    render(
      <Table regionLabel="Resumo de estoque" density="compact">
        <Table.Caption>Estoque</Table.Caption>
        <Table.Header>
          <Table.Row>
            <Table.Head sortDirection="asc" onSort={onSort}>
              Produto
            </Table.Head>
            <Table.Head numeric>Qtd.</Table.Head>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          <Table.Row selected>
            <Table.Cell>Vitamina C</Table.Cell>
            <Table.Cell numeric>12</Table.Cell>
          </Table.Row>
        </Table.Body>
      </Table>,
    )

    const region = screen.getByRole('region', { name: 'Resumo de estoque' })
    expect(region).toHaveAttribute('tabindex', '0')

    const header = screen.getByRole('columnheader', { name: 'Produto' })
    expect(header).toHaveAttribute('aria-sort', 'ascending')

    await user.click(screen.getByRole('button', { name: 'Produto' }))
    expect(onSort).toHaveBeenCalledTimes(1)

    const rows = screen.getAllByRole('row')
    expect(rows[1]).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('cell', { name: '12' })).toHaveClass('tabular-nums', 'text-right')
  })

  it('renderiza estado vazio com ação', () => {
    render(
      <Table>
        <Table.Body>
          <Table.Empty colSpan={2} title="Sem dados" description="Tente outro filtro." />
        </Table.Body>
      </Table>,
    )

    expect(screen.getByText('Sem dados')).toBeInTheDocument()
    expect(screen.getByText('Tente outro filtro.')).toBeInTheDocument()
  })

  it('suporta modo responsivo em cards com data-label nas células', () => {
    render(
      <Table responsive="cards" regionLabel="Tabela responsiva">
        <Table.Body>
          <Table.Row>
            <Table.Cell label="Produto">Dipirona</Table.Cell>
          </Table.Row>
        </Table.Body>
      </Table>,
    )

    expect(screen.getByRole('cell', { name: 'Dipirona' })).toHaveAttribute('data-label', 'Produto')
  })
})
