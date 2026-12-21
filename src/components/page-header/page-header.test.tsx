import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { Badge } from '../badge/badge'
import { Button } from '../button/button'
import { PageHeader } from './page-header'

describe('PageHeader', () => {
  it('renderiza breadcrumbs semânticos, título, badge, ações e passa no axe-core', async () => {
    const { container } = render(
      <PageHeader
        eyebrow="Operações"
        title="Faturamento mensal"
        description="Acompanhe receitas, repasses e notas fiscais emitidas."
        badge={<Badge tone="success">Ativo</Badge>}
        breadcrumbs={[
          { label: 'Início', href: '/' },
          { label: 'Financeiro', href: '/finance' },
          { label: 'Faturamento mensal' },
        ]}
        meta={<span>Atualizado há 5 minutos</span>}
        actions={
          <>
            <Button variant="secondary">Exportar</Button>
            <Button variant="primary">Nova cobrança</Button>
          </>
        }
      />,
    )

    expect(screen.getByRole('navigation', { name: 'Navegação estrutural' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Início' })).toHaveAttribute('href', '/')
    expect(screen.getByText('Faturamento mensal', { selector: 'span' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(
      screen.getByRole('heading', { level: 1, name: 'Faturamento mensal' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Nova cobrança' })).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('suporta breadcrumbs clicáveis e botão de voltar', async () => {
    const user = userEvent.setup()
    const onCrumbClick = vi.fn()
    const onBack = vi.fn()

    render(
      <PageHeader
        title="Detalhes do pedido"
        headingLevel={2}
        backLabel="Voltar para pedidos"
        onBack={onBack}
        breadcrumbs={[
          { label: 'Pedidos', onClick: onCrumbClick },
          { label: '#1042', current: true },
        ]}
      />,
    )

    expect(
      screen.getByRole('heading', { level: 2, name: 'Detalhes do pedido' }),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Pedidos' }))
    expect(onCrumbClick).toHaveBeenCalledTimes(1)

    await user.click(screen.getByRole('button', { name: 'Voltar para pedidos' }))
    expect(onBack).toHaveBeenCalledTimes(1)
  })
})
