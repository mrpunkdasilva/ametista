import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { BankingPrivacyProvider } from '../../providers'
import { expectNoA11yViolations } from '../../tests/a11y'
import { PixTransferFlow, type PixTransferRecipient } from './pix-transfer-flow'

const RECIPIENTS: PixTransferRecipient[] = [
  {
    id: 'rec-1',
    name: 'Maria Oliveira',
    bank: 'Banco Ametista',
    keyType: 'E-mail',
    keyValue: 'maria@exemplo.com',
  },
  {
    id: 'rec-2',
    name: 'Carlos Souza',
    bank: 'Banco Opala',
    keyType: 'CPF',
    keyValue: '123.456.789-00',
  },
]

describe('PixTransferFlow', () => {
  it('executa o fluxo completo de transferência Pix até o comprovante e cópia', async () => {
    const user = userEvent.setup()
    const onConfirm = vi.fn().mockReturnValue({
      transactionId: 'E9988776655',
      timestamp: '2026-12-17T10:30:00.000Z',
      formattedTimestamp: '17/12/2026 10:30',
      recipient: RECIPIENTS[1],
      amount: 150,
      formattedAmount: 'R$ 150,00',
      description: 'Almoço',
      receiptCode: 'PIX-E9988776655-123.456.789-00',
    })

    const { container } = render(
      <PixTransferFlow
        recipients={RECIPIENTS}
        availableBalance="R$ 2.500,00"
        onConfirm={onConfirm}
      />,
    )

    await expectNoA11yViolations(container)

    // Etapa 1: selecionar destinatário salvo
    await user.click(screen.getByRole('button', { name: /Carlos Souza/i }))
    await user.click(screen.getByRole('button', { name: 'Continuar' }))

    // Etapa 2: validar valor > 0 e preencher CurrencyInput + descrição
    await expectNoA11yViolations(container)
    await user.click(screen.getByRole('button', { name: 'Continuar' }))
    expect(screen.getByText('Informe um valor maior que zero.')).toBeInTheDocument()

    const amountInput = screen.getByLabelText(/Valor da transferência/i)
    await user.type(amountInput, '15000')

    const descriptionInput = screen.getByLabelText(/Descrição/i)
    await user.type(descriptionInput, 'Almoço')

    await user.click(screen.getByRole('button', { name: 'Continuar' }))

    // Etapa 3: confirmação com OtpInput
    await expectNoA11yViolations(container)
    expect(screen.getByText('Carlos Souza')).toBeInTheDocument()
    expect(screen.getByText('R$ 150,00')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Confirmar Pix' }))
    expect(screen.getByText('Informe os 6 dígitos do código de confirmação.')).toBeInTheDocument()

    for (let index = 0; index < 6; index += 1) {
      const digitInput = screen.getByLabelText(`Código de confirmação, dígito ${index + 1} de 6`)
      await user.type(digitInput, String(index + 1))
    }

    await user.click(screen.getByRole('button', { name: 'Confirmar Pix' }))

    expect(onConfirm).toHaveBeenCalledWith({
      recipient: RECIPIENTS[1],
      amount: 150,
      description: 'Almoço',
      otp: '123456',
    })

    // Etapa 4: comprovante com ID, Time e CopyButton
    await expectNoA11yViolations(container)
    expect(screen.getByText('Transferência realizada')).toBeInTheDocument()
    expect(screen.getByText('E9988776655')).toBeInTheDocument()
    expect(screen.getByText('17/12/2026 10:30')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Copiar comprovante' }))
    expect(screen.getByRole('button', { name: 'Comprovante copiado' })).toBeInTheDocument()
  })

  it('permite informar chave Pix manual quando não há contato selecionado', async () => {
    const user = userEvent.setup()

    render(<PixTransferFlow otpLength={4} />)

    await user.click(screen.getByRole('button', { name: 'Continuar' }))
    expect(
      screen.getByText('Selecione um contato salvo ou informe uma chave Pix.'),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'E-mail' }))
    await user.type(screen.getByLabelText('Chave Pix'), 'pix@opala.dev')
    await user.type(screen.getByLabelText(/Nome do destinatário/i), 'Opala Ltda')
    await user.click(screen.getByRole('button', { name: 'Continuar' }))

    expect(screen.getByText('Opala Ltda')).toBeInTheDocument()
    expect(screen.getByText('pix@opala.dev')).toBeInTheDocument()
  })

  it('oculta valores monetários quando BankingPrivacyProvider está com hidden=true', async () => {
    const user = userEvent.setup()

    render(
      <BankingPrivacyProvider hidden>
        <PixTransferFlow recipients={RECIPIENTS} availableBalance="R$ 4.000,00" otpLength={4} />
      </BankingPrivacyProvider>,
    )

    await user.click(screen.getByRole('button', { name: 'Continuar' }))
    expect(screen.getByText(/Saldo disponível: R\$ •••••/)).toBeInTheDocument()

    await user.type(screen.getByLabelText(/Valor da transferência/i), '5000')
    await user.click(screen.getByRole('button', { name: 'Continuar' }))

    expect(screen.getByText('R$ •••••')).toBeInTheDocument()
    expect(screen.queryByText('R$ 50,00')).not.toBeInTheDocument()

    for (let index = 0; index < 4; index += 1) {
      await user.type(
        screen.getByLabelText(`Código de confirmação, dígito ${index + 1} de 4`),
        '9',
      )
    }

    await user.click(screen.getByRole('button', { name: 'Confirmar Pix' }))
    expect(screen.getByText('R$ •••••')).toBeInTheDocument()
  })
})
