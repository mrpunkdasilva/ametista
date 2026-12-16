import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QrCode, Smartphone } from 'lucide-react'
import { describe, expect, it, vi } from 'vitest'
import { BalanceCard } from './balance-card'
import { BankCard } from './bank-card'
import { BankCard3D } from './bank-card-3d'
import { CreditLimitCard } from './credit-limit-card'
import { PixKeyCard } from './pix-key-card'
import { QuickActionsGrid } from './quick-actions-grid'
import { TransactionList } from './transaction-list'

describe('Seção Bancária', () => {
  it('revela número completo e CVV do cartão e dispara callback ao copiar', async () => {
    const user = userEvent.setup()
    const onCopy = vi.fn()

    render(
      <BankCard
        holderName="Ana Costa"
        last4="4821"
        fullNumber="5412 7512 3412 4821"
        expiry="08/29"
        cvv="349"
        onCopy={onCopy}
      />,
    )

    expect(screen.getByText('•••• •••• •••• 4821')).toBeInTheDocument()
    expect(screen.getByText('•••')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Mostrar dados do cartão' }))

    expect(screen.getByText('5412 7512 3412 4821')).toBeInTheDocument()
    expect(screen.getByText('349')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Copiar número do cartão' }))
    expect(onCopy).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('button', { name: 'Número copiado' })).toBeInTheDocument()
  })

  it('alterna a visibilidade do saldo no BalanceCard', async () => {
    const user = userEvent.setup()

    render(<BalanceCard balance="R$ 5.200,00" yieldText="+ R$ 30,00" defaultHidden />)

    expect(screen.getByText('••••••')).toBeInTheDocument()
    expect(screen.queryByText('R$ 5.200,00')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Mostrar saldo' }))
    expect(screen.getByText('R$ 5.200,00')).toBeInTheDocument()
  })

  it('renderiza ações rápidas e dispara onClick', async () => {
    const user = userEvent.setup()
    const onPix = vi.fn()

    render(
      <QuickActionsGrid
        items={[
          { id: 'pix', label: 'Pix', icon: <QrCode aria-hidden="true" />, onClick: onPix },
          { id: 'recarga', label: 'Recarga', icon: <Smartphone aria-hidden="true" /> },
        ]}
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Pix' }))
    expect(onPix).toHaveBeenCalledTimes(1)
  })

  it('exibe limite utilizado, disponível e barra de progresso no CreditLimitCard', () => {
    render(
      <CreditLimitCard
        used={2500}
        limit={10000}
        currentInvoice="R$ 1.200,00"
        dueDate="10/06"
      />,
    )

    expect(screen.getByRole('progressbar', { name: 'Uso do limite de crédito' })).toHaveAttribute(
      'aria-valuenow',
      '2500',
    )
    expect(screen.getByText('25%')).toBeInTheDocument()
    expect(screen.getByText('R$ 1.200,00')).toBeInTheDocument()
    expect(screen.getByText('10/06')).toBeInTheDocument()
  })

  it('renderiza lista de transações com status e estado vazio', () => {
    const { rerender } = render(
      <TransactionList
        items={[
          {
            id: 't1',
            title: 'Supermercado',
            category: 'Alimentação',
            date: 'Hoje',
            amount: '- R$ 150,00',
            type: 'expense',
            status: 'pending',
          },
        ]}
      />,
    )

    expect(screen.getByText('Supermercado')).toBeInTheDocument()
    expect(screen.getByText('Pendente')).toBeInTheDocument()

    rerender(<TransactionList items={[]} emptyMessage="Sem movimentações" />)
    expect(screen.getByText('Sem movimentações')).toBeInTheDocument()
  })

  it('copia a chave Pix e aciona onCopy', async () => {
    const user = userEvent.setup()
    const onCopy = vi.fn()

    render(<PixKeyCard keyType="E-mail" keyValue="contato@ametista.dev" onCopy={onCopy} />)

    expect(screen.getByText('E-mail')).toBeInTheDocument()
    expect(screen.getByText('contato@ametista.dev')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Copiar chave' }))
    expect(onCopy).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('button', { name: 'Copiado!' })).toBeInTheDocument()
  })

  it('exibe dados e vira o BankCard3D para mostrar o CVV no verso', async () => {
    const user = userEvent.setup()

    render(
      <BankCard3D
        holderName="Maria Oliveira"
        last4="4821"
        fullNumber="5412 7512 3412 4821"
        expiry="08/29"
        cvv="742"
      />,
    )

    expect(screen.getByText('•••• •••• •••• 4821')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Exibir dados do cartão' }))
    expect(screen.getByText('5412 7512 3412 4821')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Virar cartão para ver CVV' }))
    expect(screen.getByText('742')).toBeInTheDocument()
  })
})
