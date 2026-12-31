import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { CepAddressFields, createViaCepLookup } from './cep-address-fields'

describe('CepAddressFields', () => {
  it('fills address fields from injected onLookupCep when 8 digits are typed', async () => {
    const user = userEvent.setup()
    const onLookupCep = vi.fn().mockResolvedValue({
      street: 'Av. Paulista',
      neighborhood: 'Bela Vista',
      city: 'São Paulo',
      state: 'SP',
    })

    render(<CepAddressFields onLookupCep={onLookupCep} />)

    await user.type(screen.getByLabelText('CEP'), '01310100')

    await waitFor(() => {
      expect(onLookupCep).toHaveBeenCalledWith('01310100', expect.any(AbortSignal))
      expect(screen.getByLabelText('Logradouro')).toHaveValue('Av. Paulista')
      expect(screen.getByLabelText('Bairro')).toHaveValue('Bela Vista')
      expect(screen.getByLabelText('Cidade')).toHaveValue('São Paulo')
      expect(screen.getByLabelText('UF')).toHaveValue('SP')
    })
  })

  it('shows accessible fallback message on lookup error and keeps fields editable', async () => {
    const user = userEvent.setup()
    const onLookupCep = vi.fn().mockRejectedValue(new Error('timeout'))

    render(<CepAddressFields onLookupCep={onLookupCep} />)

    await user.type(screen.getByLabelText('CEP'), '01310100')

    expect(
      await screen.findByText('Não foi possível consultar o CEP agora. Preencha manualmente.'),
    ).toBeInTheDocument()

    const street = screen.getByLabelText('Logradouro')
    await user.type(street, 'Rua Manual')
    expect(street).toHaveValue('Rua Manual')
  })

  it('renders compact summary when filled and toggles edit mode', async () => {
    const user = userEvent.setup()
    render(
      <CepAddressFields
        compact
        defaultValue={{
          cep: '01310-100',
          street: 'Av. Paulista',
          number: '1000',
          complement: '',
          neighborhood: 'Bela Vista',
          city: 'São Paulo',
          state: 'SP',
        }}
      />,
    )

    expect(screen.getByTestId('cep-address-compact')).toHaveTextContent('Av. Paulista, 1000')
    await user.click(screen.getByRole('button', { name: 'Alterar' }))
    expect(screen.getByLabelText('Logradouro')).toHaveValue('Av. Paulista')
    await user.click(screen.getByRole('button', { name: 'Concluir edição' }))
    expect(screen.getByTestId('cep-address-compact')).toBeInTheDocument()
  })

  it('createViaCepLookup parses ViaCEP payload and handles erro: true', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          logradouro: 'Praça da Sé',
          bairro: 'Sé',
          localidade: 'São Paulo',
          uf: 'SP',
          complemento: 'lado ímpar',
        }),
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ erro: true }),
      } as Response)

    const lookup = createViaCepLookup({ timeoutMs: 2000 })
    const ac = new AbortController()

    await expect(lookup('01001-000', ac.signal)).resolves.toEqual({
      street: 'Praça da Sé',
      neighborhood: 'Sé',
      city: 'São Paulo',
      state: 'SP',
      complement: 'lado ímpar',
    })
    await expect(lookup('99999999', ac.signal)).resolves.toBeNull()

    fetchSpy.mockRestore()
  })
})
