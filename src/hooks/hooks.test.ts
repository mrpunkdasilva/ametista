import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useClipboard, useControllableState, useDisclosure, useDismiss } from './index'

describe('useClipboard', () => {
  const originalClipboard = navigator.clipboard

  beforeEach(() => {
    vi.useFakeTimers()
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: vi.fn().mockResolvedValue(undefined),
      },
      configurable: true,
    })
  })

  afterEach(() => {
    vi.useRealTimers()
    Object.defineProperty(navigator, 'clipboard', {
      value: originalClipboard,
      configurable: true,
    })
  })

  it('copia o texto, marca copied=true, chama onCopy e reseta após resetAfterMs', async () => {
    const onCopy = vi.fn()
    const { result } = renderHook(() => useClipboard({ resetAfterMs: 1500, onCopy }))

    expect(result.current.copied).toBe(false)

    let success = false
    await act(async () => {
      success = await result.current.copy('chave-pix-123')
    })

    expect(success).toBe(true)
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith('chave-pix-123')
    expect(onCopy).toHaveBeenCalledWith('chave-pix-123')
    expect(result.current.copied).toBe(true)

    act(() => {
      vi.advanceTimersByTime(1499)
    })
    expect(result.current.copied).toBe(true)

    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(result.current.copied).toBe(false)
  })

  it('limpa o estado imediatamente ao chamar reset()', async () => {
    const { result } = renderHook(() => useClipboard({ resetAfterMs: 5000 }))

    await act(async () => {
      await result.current.copy('codigo-boleto')
    })
    expect(result.current.copied).toBe(true)

    act(() => {
      result.current.reset()
    })
    expect(result.current.copied).toBe(false)
  })

  it('retorna false e mantém copied=false quando writeText falha', async () => {
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValueOnce(new Error('Permissão negada'))
    const onCopy = vi.fn()
    const { result } = renderHook(() => useClipboard({ onCopy }))

    let success = true
    await act(async () => {
      success = await result.current.copy('falha')
    })

    expect(success).toBe(false)
    expect(result.current.copied).toBe(false)
    expect(onCopy).not.toHaveBeenCalled()
  })
})

describe('useControllableState', () => {
  it('gerencia estado não controlado a partir de defaultValue e suporta updater funcional', () => {
    const onChange = vi.fn()
    const { result } = renderHook(() =>
      useControllableState<number>({ defaultValue: 10, onChange }),
    )

    expect(result.current[0]).toBe(10)

    act(() => {
      result.current[1](20)
    })
    expect(result.current[0]).toBe(20)
    expect(onChange).toHaveBeenCalledWith(20)

    act(() => {
      result.current[1]((prev) => prev + 5)
    })
    expect(result.current[0]).toBe(25)
    expect(onChange).toHaveBeenCalledWith(25)
  })

  it('respeita value controlado e dispara onChange sem alterar estado interno', () => {
    const onChange = vi.fn()
    const { result, rerender } = renderHook(
      ({ value }: { value: string }) =>
        useControllableState<string>({ value, defaultValue: 'inicial', onChange }),
      { initialProps: { value: 'controlado' } },
    )

    expect(result.current[0]).toBe('controlado')

    act(() => {
      result.current[1]('novo')
    })
    expect(onChange).toHaveBeenCalledWith('novo')
    expect(result.current[0]).toBe('controlado')

    act(() => {
      result.current[1]((prev) => `${prev}-atualizado`)
    })
    expect(onChange).toHaveBeenCalledWith('controlado-atualizado')
    expect(result.current[0]).toBe('controlado')

    rerender({ value: 'controlado-atualizado' })
    expect(result.current[0]).toBe('controlado-atualizado')
  })
})

describe('useDisclosure', () => {
  it('inicializa com defaultOpen e alterna via open, close e toggle', () => {
    const { result } = renderHook(() => useDisclosure({ defaultOpen: true }))

    expect(result.current.isOpen).toBe(true)

    act(() => {
      result.current.close()
    })
    expect(result.current.isOpen).toBe(false)

    act(() => {
      result.current.open()
    })
    expect(result.current.isOpen).toBe(true)

    act(() => {
      result.current.toggle()
    })
    expect(result.current.isOpen).toBe(false)
  })

  it('suporta modo controlado com open e onOpenChange', () => {
    const onOpenChange = vi.fn()
    const { result, rerender } = renderHook(
      ({ open }: { open: boolean }) => useDisclosure({ open, onOpenChange }),
      { initialProps: { open: false } },
    )

    expect(result.current.isOpen).toBe(false)

    act(() => {
      result.current.open()
    })
    expect(onOpenChange).toHaveBeenCalledWith(true)
    expect(result.current.isOpen).toBe(false)

    rerender({ open: true })
    expect(result.current.isOpen).toBe(true)

    act(() => {
      result.current.toggle()
    })
    expect(onOpenChange).toHaveBeenCalledWith(false)

    act(() => {
      result.current.close()
    })
    expect(onOpenChange).toHaveBeenLastCalledWith(false)
  })
})

describe('useDismiss', () => {
  let container: HTMLDivElement
  let insideChild: HTMLButtonElement
  let outsideElement: HTMLDivElement

  beforeEach(() => {
    container = document.createElement('div')
    insideChild = document.createElement('button')
    outsideElement = document.createElement('div')
    container.appendChild(insideChild)
    document.body.appendChild(container)
    document.body.appendChild(outsideElement)
  })

  afterEach(() => {
    container.remove()
    outsideElement.remove()
  })

  it('dispara onDismiss ao pressionar Escape ou clicar fora do ref e ignora cliques internos', () => {
    const onDismiss = vi.fn()
    const ref = { current: container }

    renderHook(() => useDismiss(ref, { onDismiss }))

    act(() => {
      insideChild.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))
    })
    expect(onDismiss).not.toHaveBeenCalled()

    act(() => {
      container.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))
    })
    expect(onDismiss).not.toHaveBeenCalled()

    act(() => {
      outsideElement.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))
    })
    expect(onDismiss).toHaveBeenCalledTimes(1)

    act(() => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    })
    expect(onDismiss).toHaveBeenCalledTimes(2)
  })

  it('não dispara onDismiss quando enabled é false', () => {
    const onDismiss = vi.fn()
    const ref = { current: container }

    renderHook(() => useDismiss(ref, { onDismiss, enabled: false }))

    act(() => {
      outsideElement.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    })

    expect(onDismiss).not.toHaveBeenCalled()
  })
})
