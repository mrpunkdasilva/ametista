import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { DatePicker, DateRangePicker } from './date-picker'

describe('DatePicker', () => {
  it('abre o calendário, seleciona uma data e permite limpar o valor', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()

    render(
      <DatePicker
        label="Data de início"
        defaultValue="2026-12-10"
        onChange={onChange}
      />,
    )

    const trigger = screen.getByRole('button', { name: 'Data de início' })
    expect(trigger).toHaveTextContent('10/12/2026')
    expect(trigger).toHaveAttribute('aria-expanded', 'false')

    await user.click(trigger)
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('dialog', { name: 'Data de início' })).toBeInTheDocument()

    const day15 = screen.getByRole('button', { name: /\b15 de dezembro de 2026/i })
    await user.click(day15)

    expect(onChange).toHaveBeenCalledWith('2026-12-15')
    expect(trigger).toHaveTextContent('15/12/2026')
    expect(screen.queryByRole('dialog', { name: 'Data de início' })).not.toBeInTheDocument()

    const clearButton = screen.getByRole('button', { name: 'Limpar data' })
    await user.click(clearButton)
    expect(onChange).toHaveBeenLastCalledWith(undefined)
    expect(trigger).toHaveTextContent('Selecionar data')
  })

  it('respeita minDate desabilitando datas anteriores e fecha com Escape', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()

    render(
      <DatePicker
        label="Data da entrega"
        minDate="2026-12-10"
        maxDate="2026-12-20"
        onChange={onChange}
      />,
    )

    const trigger = screen.getByRole('button', { name: 'Data da entrega' })
    await user.click(trigger)

    const disabledDay = screen.getByRole('button', { name: /\b9 de dezembro de 2026/i })
    expect(disabledDay).toBeDisabled()
    await user.click(disabledDay)
    expect(onChange).not.toHaveBeenCalled()

    const afterMaxDay = screen.getByRole('button', { name: /\b21 de dezembro de 2026/i })
    expect(afterMaxDay).toBeDisabled()

    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog', { name: 'Data da entrega' })).not.toBeInTheDocument()
  })

  it('não possui violações de acessibilidade (axe-core)', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <DatePicker
        label="Data do evento"
        hint="Escolha uma data útil"
        defaultValue="2026-12-16"
      />,
    )

    await expectNoA11yViolations(container)

    await user.click(screen.getByRole('button', { name: 'Data do evento' }))
    await expectNoA11yViolations(container)
  })
})

describe('DateRangePicker', () => {
  it('seleciona um atalho (preset) e atualiza o período', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()

    render(
      <DateRangePicker
        label="Período do relatório"
        onChange={onChange}
      />,
    )

    const trigger = screen.getByRole('button', { name: 'Período do relatório' })
    await user.click(trigger)

    const presetButton = screen.getByRole('button', { name: 'Últimos 7 dias' })
    await user.click(presetButton)

    expect(onChange).toHaveBeenCalledTimes(1)
    const calledRange = onChange.mock.calls[0][0]
    expect(calledRange.start).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    expect(calledRange.end).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    expect(screen.queryByRole('dialog', { name: 'Período do relatório' })).not.toBeInTheDocument()
  })

  it('seleciona início e fim do intervalo diretamente no calendário', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()

    render(
      <DateRangePicker
        label="Período personalizado"
        minDate="2026-12-01"
        onChange={onChange}
      />,
    )

    const trigger = screen.getByRole('button', { name: 'Período personalizado' })
    await user.click(trigger)

    await user.click(screen.getByRole('button', { name: /\b5 de dezembro de 2026/i }))
    expect(onChange).toHaveBeenLastCalledWith({ start: '2026-12-05', end: undefined })

    await user.click(screen.getByRole('button', { name: /\b12 de dezembro de 2026/i }))
    expect(onChange).toHaveBeenLastCalledWith({ start: '2026-12-05', end: '2026-12-12' })
    expect(trigger).toHaveTextContent('05/12/2026 – 12/12/2026')
    expect(screen.queryByRole('dialog', { name: 'Período personalizado' })).not.toBeInTheDocument()
  })

  it('não possui violações de acessibilidade (axe-core)', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <DateRangePicker
        label="Intervalo de análise"
        defaultValue={{ start: '2026-12-01', end: '2026-12-10' }}
      />,
    )

    await expectNoA11yViolations(container)

    await user.click(screen.getByRole('button', { name: 'Intervalo de análise' }))
    await expectNoA11yViolations(container)
  })
})
