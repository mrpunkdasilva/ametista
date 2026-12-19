import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { CopyButton } from './copy-button'

describe('CopyButton', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('copia o valor para a área de transferência, atualiza o rótulo e anuncia via role="status"', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    })

    render(
      <CopyButton value="ametista-token-123" label="Copiar token" copiedLabel="Token copiado" />,
    )

    const button = screen.getByRole('button', { name: 'Copiar token' })
    expect(screen.getByRole('status')).toHaveTextContent('')

    await act(async () => {
      fireEvent.click(button)
    })

    expect(writeText).toHaveBeenCalledWith('ametista-token-123')
    expect(screen.getByRole('button', { name: 'Token copiado' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Token copiado')

    act(() => {
      vi.advanceTimersByTime(2000)
    })

    expect(screen.getByRole('button', { name: 'Copiar token' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('')
  })
})
