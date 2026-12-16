import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Stepper } from './stepper'

const steps = [
  { id: '1', title: 'Conta', description: 'Crie seu acesso' },
  { id: '2', title: 'Perfil', description: 'Dados básicos' },
  { id: '3', title: 'Confirmação' },
]

describe('Stepper', () => {
  it('renderiza etapas em uma lista ordenada dentro de nav com aria-current na etapa atual', () => {
    render(<Stepper steps={steps} currentStep={1} />)

    const nav = screen.getByRole('navigation', { name: 'Progresso das etapas' })
    expect(nav).toBeInTheDocument()

    const items = screen.getAllByRole('listitem')
    expect(items).toHaveLength(3)
    expect(items[0]).not.toHaveAttribute('aria-current')
    expect(items[1]).toHaveAttribute('aria-current', 'step')
    expect(items[2]).not.toHaveAttribute('aria-current')
  })

  it('aciona onStepClick com o índice correto ao clicar em uma etapa', async () => {
    const user = userEvent.setup()
    const onStepClick = vi.fn()
    render(<Stepper steps={steps} currentStep={0} onStepClick={onStepClick} />)

    await user.click(screen.getByRole('button', { name: /Perfil/i }))
    expect(onStepClick).toHaveBeenCalledWith(1)
  })

  it('renderiza na orientação vertical com descrições', () => {
    render(<Stepper steps={steps} currentStep={2} orientation="vertical" />)

    expect(screen.getByText('Crie seu acesso')).toBeInTheDocument()
    expect(screen.getByText('Dados básicos')).toBeInTheDocument()
    expect(screen.getByText('Confirmação')).toBeInTheDocument()
  })
})
