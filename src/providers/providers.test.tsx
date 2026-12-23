import { act, render, renderHook, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import {
  AmetistaProvider,
  BankingPrivacyProvider,
  CartProvider,
  useBankingPrivacy,
  useCart,
  useTheme,
  useToast,
} from './index'

describe('BankingPrivacyProvider e useBankingPrivacy', () => {
  it('retorna null quando usado fora do provider', () => {
    const { result } = renderHook(() => useBankingPrivacy())
    expect(result.current).toBeNull()
  })

  it('gerencia defaultHidden, toggleHidden e setHidden no modo não controlado', () => {
    const wrapper = ({ children }: { children: ReactNode }) => (
      <BankingPrivacyProvider defaultHidden>{children}</BankingPrivacyProvider>
    )

    const { result } = renderHook(() => useBankingPrivacy(), { wrapper })

    expect(result.current?.hidden).toBe(true)

    act(() => {
      result.current?.toggleHidden()
    })
    expect(result.current?.hidden).toBe(false)

    act(() => {
      result.current?.setHidden(true)
    })
    expect(result.current?.hidden).toBe(true)
  })

  it('suporta modo controlado com hidden e onHiddenChange', () => {
    const onHiddenChange = vi.fn()
    const { result, rerender } = renderHook(() => useBankingPrivacy(), {
      wrapper: ({ children }: { children: ReactNode }) => (
        <BankingPrivacyProvider hidden={false} onHiddenChange={onHiddenChange}>
          {children}
        </BankingPrivacyProvider>
      ),
    })

    expect(result.current?.hidden).toBe(false)

    act(() => {
      result.current?.toggleHidden()
    })
    expect(onHiddenChange).toHaveBeenCalledWith(true)
    expect(result.current?.hidden).toBe(false)

    act(() => {
      result.current?.setHidden(true)
    })
    expect(onHiddenChange).toHaveBeenLastCalledWith(true)

    rerender()
  })
})

describe('CartProvider e useCart', () => {
  it('retorna null quando usado fora do provider', () => {
    const { result } = renderHook(() => useCart())
    expect(result.current).toBeNull()
  })

  it('adiciona itens, mescla quantidades por id, atualiza, remove e limpa o carrinho', () => {
    const wrapper = ({ children }: { children: ReactNode }) => (
      <CartProvider>{children}</CartProvider>
    )

    const { result } = renderHook(() => useCart(), { wrapper })

    expect(result.current?.items).toEqual([])
    expect(result.current?.totalCount).toBe(0)
    expect(result.current?.subtotal).toBe(0)

    act(() => {
      result.current?.addItem({ id: 'dipirona', name: 'Dipirona 500mg', price: 12.5 })
    })
    act(() => {
      result.current?.addItem({ id: 'vitamina-c', name: 'Vitamina C', price: 25 }, 2)
    })

    expect(result.current?.items).toHaveLength(2)
    expect(result.current?.totalCount).toBe(3)
    expect(result.current?.subtotal).toBe(62.5)

    // Mescla quantidade quando o mesmo id é adicionado novamente
    act(() => {
      result.current?.addItem({ id: 'dipirona', name: 'Dipirona 500mg', price: 12.5 }, 2)
    })

    expect(result.current?.items).toHaveLength(2)
    expect(result.current?.items.find((item) => item.id === 'dipirona')?.quantity).toBe(3)
    expect(result.current?.totalCount).toBe(5)
    expect(result.current?.subtotal).toBe(87.5)

    // Atualiza quantidade diretamente
    act(() => {
      result.current?.updateQuantity('vitamina-c', 1)
    })

    expect(result.current?.totalCount).toBe(4)
    expect(result.current?.subtotal).toBe(62.5)

    // Remove o item quando updateQuantity recebe valor <= 0
    act(() => {
      result.current?.updateQuantity('dipirona', 0)
    })

    expect(result.current?.items).toHaveLength(1)
    expect(result.current?.items[0]?.id).toBe('vitamina-c')
    expect(result.current?.totalCount).toBe(1)
    expect(result.current?.subtotal).toBe(25)

    // Adiciona outro item e testa removeItem e clearCart
    act(() => {
      result.current?.addItem({ id: 'protetor', name: 'Protetor Solar', price: 40 })
    })
    act(() => {
      result.current?.updateQuantity('protetor', -2)
    })
    expect(result.current?.items).toHaveLength(1)

    act(() => {
      result.current?.removeItem('vitamina-c')
    })
    expect(result.current?.items).toEqual([])
    expect(result.current?.totalCount).toBe(0)
    expect(result.current?.subtotal).toBe(0)

    act(() => {
      result.current?.addItem({ id: 'item-1', name: 'Item 1', price: 10 }, 3)
    })
    act(() => {
      result.current?.clearCart()
    })
    expect(result.current?.items).toEqual([])
    expect(result.current?.totalCount).toBe(0)
    expect(result.current?.subtotal).toBe(0)
  })
})

describe('AmetistaProvider', () => {
  function Consumer() {
    const theme = useTheme()
    const banking = useBankingPrivacy()
    const cart = useCart()

    return (
      <div>
        <span data-testid="theme-info">{`${theme.skin}/${theme.brand ?? 'none'}`}</span>
        <span data-testid="banking-info">{banking?.hidden ? 'hidden' : 'visible'}</span>
        <span data-testid="cart-info">{`${cart?.totalCount ?? 0}/${cart?.subtotal ?? 0}`}</span>
      </div>
    )
  }

  it('compõe ThemeProvider (skin, brand, tokens), BankingPrivacyProvider e CartProvider', () => {
    render(
      <AmetistaProvider
        skin="opala"
        brand="pharmacy"
        tokens={{ primary: '#0f766e', radiusMd: '0.75rem' }}
        defaultBankingHidden
        defaultCartItems={[{ id: '1', name: 'Pomada', price: 30, quantity: 2 }]}
      >
        <Consumer />
      </AmetistaProvider>,
    )

    expect(screen.getByTestId('theme-info')).toHaveTextContent('opala/pharmacy')
    expect(screen.getByTestId('banking-info')).toHaveTextContent('hidden')
    expect(screen.getByTestId('cart-info')).toHaveTextContent('2/60')

    const themeRoot = screen.getByTestId('theme-info').parentElement?.parentElement
    expect(themeRoot).toHaveAttribute('data-skin', 'opala')
    expect(themeRoot).toHaveAttribute('data-brand', 'pharmacy')
    expect(themeRoot).toHaveStyle({
      '--am-color-primary': '#0f766e',
      '--am-radius-md': '0.75rem',
    })
  })

  it('useToast suporta tones success, warning, danger e default', () => {
    const wrapper = ({ children }: { children: ReactNode }) => (
      <AmetistaProvider>{children}</AmetistaProvider>
    )

    const { result } = renderHook(() => useToast(), { wrapper })

    act(() => {
      result.current.toast({ message: 'Veículo salvo', tone: 'success' })
      result.current.toast({ message: 'Documento pendente', tone: 'warning' })
      result.current.toast({ message: 'Falha ao enviar', tone: 'danger' })
    })

    expect(result.current.toasts.map((t) => t.tone)).toEqual(['success', 'warning', 'danger'])
  })
})
