import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { StreamingMessage, resolveLatencyTier } from './streaming-message'

describe('StreamingMessage', () => {
  it('resolve corretamente os 3 limiares de latência (<1s, 1-10s, >10s)', () => {
    expect(resolveLatencyTier(450)).toBe('instant')
    expect(resolveLatencyTier(2500)).toBe('moderate')
    expect(resolveLatencyTier(12000)).toBe('background')
    expect(resolveLatencyTier(12000, 'instant')).toBe('instant')
  })

  it('exibe feedback modeless em segundo plano com cancelamento acessível via teclado', async () => {
    const user = userEvent.setup()
    const onCancel = vi.fn()

    const { container } = render(
      <StreamingMessage status="loading" elapsedMs={12500} onCancel={onCancel} />,
    )

    const status = screen.getByRole('status')
    expect(status).toHaveTextContent('Processando em segundo plano')
    expect(screen.getByText(/continuar usando a página/i)).toBeInTheDocument()

    const cancelBtn = screen.getByRole('button', { name: 'Cancelar' })
    cancelBtn.focus()
    expect(cancelBtn).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(onCancel).toHaveBeenCalledTimes(1)

    await expectNoA11yViolations(container)
  })

  it('exibe conteúdo em streaming, fontes rastreáveis e passa no axe-core', async () => {
    const { container } = render(
      <StreamingMessage
        status="complete"
        author="Copiloto Ametista"
        headingLevel="h2"
        content="Resumo financeiro do trimestre concluído com base nos documentos anexados."
        sources={[
          { id: '1', title: 'Relatório Q3.pdf', url: 'https://example.com/q3' },
          { id: '2', title: 'Base Interna de Métricas' },
        ]}
        onRetry={vi.fn()}
      />,
    )

    expect(screen.getByRole('heading', { level: 2, name: 'Copiloto Ametista' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Resposta concluída.')

    const sourceLink = screen.getByRole('link', { name: 'Relatório Q3.pdf (abre em nova aba)' })
    expect(sourceLink).toHaveAttribute('href', 'https://example.com/q3')
    expect(screen.getByText('Base Interna de Métricas')).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('usa role alert em erro e permite tentar novamente', async () => {
    const user = userEvent.setup()
    const onRetry = vi.fn()

    const { container } = render(
      <StreamingMessage
        status="error"
        errorMessage="Limite de requisições atingido."
        onRetry={onRetry}
      />,
    )

    expect(screen.getByRole('alert')).toHaveTextContent('Limite de requisições atingido.')
    expect(screen.getByRole('status')).toHaveTextContent('')
    await user.click(screen.getByRole('button', { name: 'Tentar novamente' }))
    expect(onRetry).toHaveBeenCalledTimes(1)

    await expectNoA11yViolations(container)
  })
})
