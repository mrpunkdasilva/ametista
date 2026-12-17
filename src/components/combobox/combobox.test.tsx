import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { Combobox, type ComboboxOption } from './combobox'

const sampleOptions: ComboboxOption[] = [
  { value: 'react', label: 'React', description: 'Biblioteca para interfaces' },
  { value: 'vue', label: 'Vue', description: 'Framework progressivo' },
  { value: 'svelte', label: 'Svelte', description: 'Compilador reativo' },
  { value: 'angular', label: 'Angular', disabled: true },
]

describe('Combobox', () => {
  it('filtra opções ao digitar no campo', async () => {
    const user = userEvent.setup()
    render(<Combobox label="Framework" options={sampleOptions} />)

    const input = screen.getByRole('combobox', { name: 'Framework' })
    await user.type(input, 'sve')

    expect(screen.getByRole('option', { name: /Svelte/ })).toBeInTheDocument()
    expect(screen.queryByRole('option', { name: /React/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('option', { name: /Vue/ })).not.toBeInTheDocument()
  })

  it('seleciona opção com navegação por teclado ArrowDown e Enter', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Combobox label="Framework" options={sampleOptions} onValueChange={onValueChange} />)

    const input = screen.getByRole('combobox', { name: 'Framework' })
    await user.click(input)
    await user.keyboard('{ArrowDown}{Enter}')

    expect(onValueChange).toHaveBeenCalledWith('vue')
    expect(input).toHaveValue('Vue')
    expect(input).toHaveAttribute('aria-expanded', 'false')
  })

  it('adiciona e remove chips no modo de seleção múltipla', async () => {
    const user = userEvent.setup()
    const onValuesChange = vi.fn()
    render(
      <Combobox
        label="Tecnologias"
        multiple
        options={sampleOptions}
        onValuesChange={onValuesChange}
      />,
    )

    const input = screen.getByRole('combobox', { name: 'Tecnologias' })
    await user.click(input)

    await user.click(screen.getByRole('option', { name: /React/ }))
    expect(onValuesChange).toHaveBeenLastCalledWith(['react'])
    expect(screen.getByRole('button', { name: 'Remove React' })).toBeInTheDocument()

    await user.click(screen.getByRole('option', { name: /Vue/ }))
    expect(onValuesChange).toHaveBeenLastCalledWith(['react', 'vue'])
    expect(screen.getByRole('button', { name: 'Remove Vue' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Remove React' }))
    expect(onValuesChange).toHaveBeenLastCalledWith(['vue'])
    expect(screen.queryByRole('button', { name: 'Remove React' })).not.toBeInTheDocument()
  })

  it('aciona onQueryChange para filtragem assíncrona e exibe estado de carregamento', async () => {
    const user = userEvent.setup()
    const onQueryChange = vi.fn()
    const { rerender } = render(
      <Combobox
        label="Buscar usuário"
        options={[]}
        query=""
        onQueryChange={onQueryChange}
      />,
    )

    const input = screen.getByRole('combobox', { name: 'Buscar usuário' })
    await user.type(input, 'a')

    expect(onQueryChange).toHaveBeenCalledWith('a')

    rerender(
      <Combobox
        label="Buscar usuário"
        options={[]}
        query="a"
        loading
        onQueryChange={onQueryChange}
      />,
    )

    expect(screen.getByRole('status')).toHaveTextContent('Loading options...')
  })

  it('não apresenta violações de acessibilidade no estado fechado e aberto', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <Combobox
        label="Framework"
        hint="Escolha seu framework principal"
        options={sampleOptions}
      />,
    )

    await expectNoA11yViolations(container)

    const input = screen.getByRole('combobox', { name: 'Framework' })
    await user.click(input)

    expect(input).toHaveAttribute('aria-expanded', 'true')
    await expectNoA11yViolations(container)
  })
})
