import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Rating } from './rating'

describe('Rating', () => {
  it('renderiza radiogroup acessível e seleciona estrela por clique', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()

    render(<Rating label="Avaliação" onChange={onChange} />)

    expect(screen.getByRole('radiogroup', { name: 'Avaliação' })).toBeInTheDocument()
    const radios = screen.getAllByRole('radio')
    expect(radios).toHaveLength(5)

    await user.click(radios[3])
    expect(onChange).toHaveBeenCalledWith(4)
    expect(radios[3]).toHaveAttribute('aria-checked', 'true')
  })

  it('navega com setas, Home e End pelo teclado', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()

    render(<Rating label="Nota" defaultValue={2} onChange={onChange} />)

    const radios = screen.getAllByRole('radio')
    radios[1].focus()

    await user.keyboard('{ArrowRight}')
    expect(onChange).toHaveBeenLastCalledWith(3)
    expect(radios[2]).toHaveFocus()

    await user.keyboard('{ArrowLeft}')
    expect(onChange).toHaveBeenLastCalledWith(2)
    expect(radios[1]).toHaveFocus()

    await user.keyboard('{End}')
    expect(onChange).toHaveBeenLastCalledWith(5)
    expect(radios[4]).toHaveFocus()

    await user.keyboard('{Home}')
    expect(onChange).toHaveBeenLastCalledWith(1)
    expect(radios[0]).toHaveFocus()
  })

  it('não dispara onChange quando readOnly é true', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()

    render(<Rating label="Nota" value={4} readOnly onChange={onChange} />)

    const group = screen.getByRole('radiogroup', { name: 'Nota' })
    expect(group).toHaveAttribute('aria-readonly', 'true')

    await user.click(screen.getAllByRole('radio')[0])
    expect(onChange).not.toHaveBeenCalled()
  })
})
