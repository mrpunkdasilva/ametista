import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { NumberInput } from './number-input'

describe('NumberInput', () => {
  it('renderiza spinbutton acessível com rótulo, dica, unidade e passa no axe-core', async () => {
    const { container } = render(
      <NumberInput
        label="Quantidade"
        hint="Selecione entre 1 e 10"
        defaultValue={2}
        min={1}
        max={10}
        unit="un"
      />,
    )

    const spinbutton = screen.getByRole('spinbutton', { name: 'Quantidade' })
    expect(spinbutton).toHaveValue('2')
    expect(spinbutton).toHaveAttribute('aria-valuemin', '1')
    expect(spinbutton).toHaveAttribute('aria-valuemax', '10')
    expect(spinbutton).toHaveAttribute('aria-valuenow', '2')
    expect(spinbutton).toHaveAttribute('aria-valuetext', '2 un')
    expect(spinbutton).toHaveAccessibleDescription('Selecione entre 1 e 10')

    await expectNoA11yViolations(container)
  })

  it('incrementa e decrementa pelos botões respeitando min, max e step decimal', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()

    render(
      <NumberInput
        label="Peso"
        defaultValue={0.2}
        min={0}
        max={0.4}
        step={0.1}
        onChange={onChange}
      />,
    )

    const spinbutton = screen.getByRole('spinbutton', { name: 'Peso' })
    const incBtn = screen.getByRole('button', { name: 'Aumentar valor' })
    const decBtn = screen.getByRole('button', { name: 'Diminuir valor' })

    await user.click(incBtn)
    expect(spinbutton).toHaveValue('0.3')
    expect(onChange).toHaveBeenLastCalledWith(0.3)

    await user.click(incBtn)
    expect(spinbutton).toHaveValue('0.4')
    expect(incBtn).toBeDisabled()

    await user.click(decBtn)
    await user.click(decBtn)
    await user.click(decBtn)
    await user.click(decBtn)
    expect(spinbutton).toHaveValue('0.0')
    expect(decBtn).toBeDisabled()
  })

  it('suporta atalhos de teclado ArrowUp, ArrowDown, PageUp, PageDown, Home e End', async () => {
    const user = userEvent.setup()
    render(<NumberInput label="Limite" defaultValue={20} min={0} max={100} step={5} />)

    const spinbutton = screen.getByRole('spinbutton', { name: 'Limite' })
    spinbutton.focus()

    await user.keyboard('{ArrowUp}')
    expect(spinbutton).toHaveValue('25')

    await user.keyboard('{ArrowDown}')
    expect(spinbutton).toHaveValue('20')

    await user.keyboard('{PageUp}')
    expect(spinbutton).toHaveValue('70')

    await user.keyboard('{PageDown}')
    expect(spinbutton).toHaveValue('20')

    await user.keyboard('{End}')
    expect(spinbutton).toHaveValue('100')

    await user.keyboard('{Home}')
    expect(spinbutton).toHaveValue('0')
  })

  it('limita o valor digitado ao intervalo no blur e exibe erro acessível', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()

    const { container } = render(
      <NumberInput
        label="Parcelas"
        min={1}
        max={12}
        error="Valor fora do limite"
        onChange={onChange}
      />,
    )

    const spinbutton = screen.getByRole('spinbutton', { name: 'Parcelas' })
    expect(spinbutton).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByRole('alert')).toHaveTextContent('Valor fora do limite')

    await user.type(spinbutton, '99')
    await user.tab()

    expect(spinbutton).toHaveValue('12')
    expect(onChange).toHaveBeenLastCalledWith(12)

    await expectNoA11yViolations(container)
  })
})
