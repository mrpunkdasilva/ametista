import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { AiFeedback } from './ai-feedback'

describe('AiFeedback', () => {
  it('exibe indicador de confiança humanizado com contagem de fontes e passa no axe-core', async () => {
    const { container } = render(<AiFeedback confidence="high" sourceCount={3} />)

    expect(screen.getByText('Alta confiança')).toBeInTheDocument()
    expect(screen.getByText(/3 fontes/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Resposta útil' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )

    await expectNoA11yViolations(container)
  })

  it('abre formulário estruturado ao avaliar negativamente, permite seleção de motivos e envia', async () => {
    const user = userEvent.setup()
    const onRate = vi.fn()
    const onSubmit = vi.fn()

    const { container } = render(
      <AiFeedback confidence="medium" onRate={onRate} onSubmit={onSubmit} />,
    )

    const downBtn = screen.getByRole('button', { name: 'Resposta não útil' })
    await user.click(downBtn)

    expect(onRate).toHaveBeenCalledWith('down')
    expect(downBtn).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText('O que pode melhorar nesta resposta?')).toBeInTheDocument()

    await expectNoA11yViolations(container)

    const reasonBtn = screen.getByRole('button', { name: 'Informação imprecisa' })
    await user.click(reasonBtn)
    expect(reasonBtn).toHaveAttribute('aria-pressed', 'true')

    const textarea = screen.getByLabelText('Comentário adicional (opcional)')
    await user.type(textarea, 'Faltaram os dados de 2026.')

    await user.click(screen.getByRole('button', { name: 'Enviar avaliação' }))

    expect(onSubmit).toHaveBeenCalledWith({
      rating: 'down',
      reasons: ['inaccurate'],
      comment: 'Faltaram os dados de 2026.',
    })
    expect(screen.getByRole('status')).toHaveTextContent(
      'Obrigado pelo retorno. Avaliação registrada.',
    )
  })

  it('fecha o painel estruturado com Escape e restaura o foco no botão de voto', async () => {
    const user = userEvent.setup()

    render(<AiFeedback confidence="low" />)

    const downBtn = screen.getByRole('button', { name: 'Resposta não útil' })
    await user.click(downBtn)

    const reasonBtn = screen.getByRole('button', { name: 'Fonte desatualizada' })
    reasonBtn.focus()
    expect(reasonBtn).toHaveFocus()

    await user.keyboard('{Escape}')

    expect(screen.queryByText('O que pode melhorar nesta resposta?')).not.toBeInTheDocument()
    expect(downBtn).toHaveFocus()
  })

  it('permite desfazer avaliação enviada e restaura o foco sem perda', async () => {
    const user = userEvent.setup()
    const onRate = vi.fn()

    render(<AiFeedback onRate={onRate} onSubmit={vi.fn()} />)

    const downBtn = screen.getByRole('button', { name: 'Resposta não útil' })
    await user.click(downBtn)
    await user.click(screen.getByRole('button', { name: 'Enviar avaliação' }))

    const undoBtn = screen.getByRole('button', { name: 'Desfazer' })
    expect(undoBtn).toHaveFocus()

    await user.click(undoBtn)
    expect(onRate).toHaveBeenLastCalledWith(null)
    expect(screen.queryByText(/Avaliação registrada/i)).not.toBeInTheDocument()
    expect(downBtn).toHaveFocus()
  })
})
