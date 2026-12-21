import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { AutocompleteInput, type AutocompleteOption } from './autocomplete-input'

const cityOptions: AutocompleteOption[] = [
  { value: 'sp', label: 'São Paulo', description: 'SP · Brazil' },
  { value: 'rj', label: 'Rio de Janeiro', description: 'RJ · Brazil' },
  { value: 'bh', label: 'Belo Horizonte', description: 'MG · Brazil' },
  { value: 'curitiba', label: 'Curitiba', description: 'PR · Brazil', disabled: true },
]

describe('AutocompleteInput', () => {
  it('filters synchronous options, navigates by keyboard, and selects on Enter', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    const onValueChange = vi.fn()

    const { container } = render(
      <AutocompleteInput
        label="City"
        options={cityOptions}
        onSelect={onSelect}
        onValueChange={onValueChange}
      />,
    )

    const input = screen.getByRole('combobox', { name: 'City' })
    await expectNoA11yViolations(container)

    await user.type(input, 'o')
    expect(input).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('option', { name: /São Paulo/ })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: /Rio de Janeiro/ })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: /Belo Horizonte/ })).toBeInTheDocument()

    await expectNoA11yViolations(container)

    await user.keyboard('{ArrowDown}{Enter}')
    expect(onSelect).toHaveBeenCalledWith(cityOptions[1])
    expect(input).toHaveValue('Rio de Janeiro')
    expect(input).toHaveAttribute('aria-expanded', 'false')
  })

  it('clears the input and restores focus when the clear button is clicked', async () => {
    const user = userEvent.setup()
    render(<AutocompleteInput label="City" options={cityOptions} defaultValue="São Paulo" />)

    const input = screen.getByRole('combobox', { name: 'City' })
    expect(input).toHaveValue('São Paulo')

    const clearBtn = screen.getByRole('button', { name: 'Clear input' })
    await user.click(clearBtn)

    expect(input).toHaveValue('')
    expect(input).toHaveFocus()
    expect(input).toHaveAttribute('aria-expanded', 'false')
  })

  it('supports debounced async search with AbortSignal and resolves suggestions', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    const onSearch = vi.fn(async (query: string, signal: AbortSignal) => {
      expect(signal).toBeInstanceOf(AbortSignal)
      return cityOptions.filter((opt) => opt.label.toLowerCase().includes(query.toLowerCase()))
    })

    const { container } = render(
      <AutocompleteInput
        label="Remote city"
        debounceMs={0}
        onSearch={onSearch}
        onSelect={onSelect}
      />,
    )

    const input = screen.getByRole('combobox', { name: 'Remote city' })
    await user.type(input, 'Belo')

    await waitFor(() => {
      expect(onSearch).toHaveBeenCalled()
      expect(screen.getByRole('option', { name: /Belo Horizonte/ })).toBeInTheDocument()
    })

    await expectNoA11yViolations(container)

    await user.click(screen.getByRole('option', { name: /Belo Horizonte/ }))
    expect(onSelect).toHaveBeenCalledWith(cityOptions[2])
    expect(input).toHaveValue('Belo Horizonte')
  })

  it('shows inline error alert when async search fails and closes on Escape', async () => {
    const user = userEvent.setup()
    const onSearch = vi.fn(async () => {
      throw new Error('Network down')
    })

    render(
      <AutocompleteInput
        label="Search"
        debounceMs={0}
        errorMessage="Unable to fetch matches."
        onSearch={onSearch}
      />,
    )

    const input = screen.getByRole('combobox', { name: 'Search' })
    await user.type(input, 'test')

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Unable to fetch matches.')
    })

    await user.keyboard('{Escape}')
    expect(input).toHaveAttribute('aria-expanded', 'false')
  })
})
