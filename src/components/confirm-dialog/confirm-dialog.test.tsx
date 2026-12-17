import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ToastProvider, useToast } from '../../providers'
import { expectNoA11yViolations } from '../../tests/a11y'
import { Button } from '../button/button'
import { ConfirmDialog } from './confirm-dialog'

afterEach(() => {
  vi.useRealTimers()
})

describe('ConfirmDialog', () => {
  it('abre pelo gatilho, confirma e fecha o diálogo', async () => {
    const user = userEvent.setup()
    const onConfirm = vi.fn()

    render(
      <ConfirmDialog
        title="Publicar alterações"
        description="As mudanças ficarão visíveis para toda a equipe."
        trigger={<Button>Abrir confirmação</Button>}
        onConfirm={onConfirm}
      />,
    )

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Abrir confirmação' }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByText('Publicar alterações')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Confirmar' }))
    expect(onConfirm).toHaveBeenCalledTimes(1)
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
  })

  it('aciona onCancel e fecha ao cancelar', async () => {
    const user = userEvent.setup()
    const onCancel = vi.fn()
    const onConfirm = vi.fn()

    render(
      <ConfirmDialog
        title="Descartar rascunho"
        defaultOpen
        onConfirm={onConfirm}
        onCancel={onCancel}
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Cancelar' }))
    expect(onCancel).toHaveBeenCalledTimes(1)
    expect(onConfirm).not.toHaveBeenCalled()
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
  })

  it('suporta onConfirm assíncrono com estado de carregamento', async () => {
    const user = userEvent.setup()
    let resolveConfirm!: () => void
    const onConfirm = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          resolveConfirm = resolve
        }),
    )

    render(
      <ConfirmDialog
        title="Enviar relatório"
        defaultOpen
        confirmLabel="Enviar"
        onConfirm={onConfirm}
      />,
    )

    const confirmButton = screen.getByRole('button', { name: 'Enviar' })
    await user.click(confirmButton)

    expect(confirmButton).toBeDisabled()
    expect(confirmButton).toHaveAttribute('aria-busy', 'true')
    expect(screen.getByRole('button', { name: 'Cancelar' })).toBeDisabled()
    expect(screen.getByRole('dialog')).toBeInTheDocument()

    await act(async () => {
      resolveConfirm()
    })

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
  })

  it('aplica o tom danger para ações destrutivas', () => {
    render(
      <ConfirmDialog
        title="Excluir conta"
        tone="danger"
        confirmLabel="Excluir"
        defaultOpen
        onConfirm={vi.fn()}
      />,
    )

    const confirmButton = screen.getByRole('button', { name: 'Excluir' })
    expect(confirmButton.className).toContain('bg-am-danger')
    expect(screen.getByText('Esta ação não pode ser desfeita.')).toBeInTheDocument()
  })

  it('não possui violações de acessibilidade quando aberto', async () => {
    const { container } = render(
      <ConfirmDialog
        title="Confirmar exclusão"
        description="Esta operação removerá o registro selecionado."
        tone="danger"
        defaultOpen
        onConfirm={vi.fn()}
      />,
    )

    await expectNoA11yViolations(container)
  })
})

function ToastHarness() {
  const { toasts, toast, dismiss, clear } = useToast()

  return (
    <div>
      <span data-testid="toast-count">{toasts.length}</span>
      <button
        type="button"
        onClick={() => toast({ id: 'first', message: 'Salvo com sucesso', durationMs: 0 })}
      >
        Adicionar fixo
      </button>
      <button
        type="button"
        onClick={() => toast({ message: 'Erro ao processar', tone: 'danger', durationMs: 1500 })}
      >
        Adicionar temporário
      </button>
      <button type="button" onClick={() => dismiss('first')}>
        Dispensar primeiro
      </button>
      <button type="button" onClick={() => clear()}>
        Limpar todos
      </button>
    </div>
  )
}

describe('ToastProvider e useToast', () => {
  it('lança erro claro quando useToast é usado fora de ToastProvider', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => render(<ToastHarness />)).toThrow('useToast must be used within a ToastProvider')
    consoleError.mockRestore()
  })

  it('enfileira, dispensa manualmente e limpa notificações', async () => {
    const user = userEvent.setup()

    render(
      <ToastProvider>
        <ToastHarness />
      </ToastProvider>,
    )

    await user.click(screen.getByRole('button', { name: 'Adicionar fixo' }))
    expect(screen.getByTestId('toast-count')).toHaveTextContent('1')
    expect(screen.getByRole('status')).toHaveTextContent('Salvo com sucesso')

    await user.click(screen.getByRole('button', { name: 'Dispensar primeiro' }))
    expect(screen.getByTestId('toast-count')).toHaveTextContent('0')
    expect(screen.queryByText('Salvo com sucesso')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Adicionar fixo' }))
    await user.click(screen.getByRole('button', { name: 'Adicionar temporário' }))
    expect(screen.getByTestId('toast-count')).toHaveTextContent('2')

    await user.click(screen.getByRole('button', { name: 'Limpar todos' }))
    expect(screen.getByTestId('toast-count')).toHaveTextContent('0')
  })

  it('dispensa automaticamente após durationMs e mantém quando durationMs é 0', () => {
    vi.useFakeTimers()

    render(
      <ToastProvider>
        <ToastHarness />
      </ToastProvider>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Adicionar fixo' }))
    fireEvent.click(screen.getByRole('button', { name: 'Adicionar temporário' }))

    expect(screen.getByTestId('toast-count')).toHaveTextContent('2')

    act(() => {
      vi.advanceTimersByTime(1500)
    })

    expect(screen.getByTestId('toast-count')).toHaveTextContent('1')
    expect(screen.getByText('Salvo com sucesso')).toBeInTheDocument()
    expect(screen.queryByText('Erro ao processar')).not.toBeInTheDocument()

    act(() => {
      vi.advanceTimersByTime(10000)
    })

    expect(screen.getByTestId('toast-count')).toHaveTextContent('1')
  })

  it('não possui violações de acessibilidade com notificações ativas', async () => {
    const user = userEvent.setup()

    const { container } = render(
      <ToastProvider>
        <ToastHarness />
      </ToastProvider>,
    )

    await user.click(screen.getByRole('button', { name: 'Adicionar fixo' }))
    await expectNoA11yViolations(container)
  })
})
