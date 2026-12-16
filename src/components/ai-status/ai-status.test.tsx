import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { AiStatus } from './ai-status'

describe('AiStatus', () => {
  it('anuncia estados ativos com role status e permite cancelamento', async () => {
    const user = userEvent.setup()
    const onCancel = vi.fn()

    render(<AiStatus state="thinking" detail="Analisando documentos" onCancel={onCancel} />)

    const status = screen.getByRole('status')
    expect(status).toHaveTextContent('Pensando...')
    expect(status).toHaveTextContent('Analisando documentos')

    await user.click(screen.getByRole('button', { name: 'Cancelar' }))
    expect(onCancel).toHaveBeenCalledTimes(1)
  })

  it('usa role alert quando o estado é de erro', () => {
    render(<AiStatus state="error" detail="Tente novamente em instantes." />)

    const alert = screen.getByRole('alert')
    expect(alert).toHaveTextContent('Não foi possível concluir')
    expect(alert).toHaveTextContent('Tente novamente em instantes.')
  })
})
