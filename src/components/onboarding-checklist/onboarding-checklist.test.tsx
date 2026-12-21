import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { OnboardingChecklist, type OnboardingChecklistItem } from './onboarding-checklist'

const sampleItems: OnboardingChecklistItem[] = [
  {
    id: 'profile',
    title: 'Complete workspace profile',
    description: 'Add your organization name and logo.',
    completed: true,
    badge: '1 min',
  },
  {
    id: 'invite',
    title: 'Invite team members',
    description: 'Collaborate with teammates on projects.',
    actionLabel: 'Invite',
    onAction: vi.fn(),
  },
  {
    id: 'deploy',
    title: 'Connect repository',
    description: 'Link GitHub or GitLab for automated deploys.',
    href: '#connect-repo',
    actionLabel: 'Connect',
  },
]

describe('OnboardingChecklist', () => {
  it('renderiza progresso inicial, checkboxes semânticos e passa no axe-core', async () => {
    const { container } = render(
      <OnboardingChecklist
        title="Configure sua conta"
        description="Finalize os passos iniciais para começar."
        items={sampleItems}
      />,
    )

    expect(screen.getByRole('heading', { name: 'Configure sua conta' })).toBeInTheDocument()
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '1')
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuemax', '3')
    expect(screen.getByText('33%')).toBeInTheDocument()

    const firstCheckbox = screen.getByRole('checkbox', { name: /Complete workspace profile/ })
    expect(firstCheckbox).toBeChecked()

    await expectNoA11yViolations(container)
  })

  it('alterna conclusão dos itens, dispara callbacks e exibe mensagem final ao completar tudo', async () => {
    const user = userEvent.setup()
    const onToggleItem = vi.fn()
    const onCompletedIdsChange = vi.fn()

    render(
      <OnboardingChecklist
        items={sampleItems}
        onToggleItem={onToggleItem}
        onCompletedIdsChange={onCompletedIdsChange}
        completionMessage="Tudo pronto!"
      />,
    )

    const inviteCheckbox = screen.getByRole('checkbox', { name: /Invite team members/ })
    const deployCheckbox = screen.getByRole('checkbox', { name: /Connect repository/ })

    await user.click(inviteCheckbox)
    expect(onToggleItem).toHaveBeenCalledWith('invite', true)
    expect(onCompletedIdsChange).toHaveBeenLastCalledWith(['profile', 'invite'])

    await user.click(deployCheckbox)
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '3')
    expect(screen.getByText('100%')).toBeInTheDocument()
    expect(screen.getAllByText('Tudo pronto!').length).toBeGreaterThanOrEqual(1)
  })

  it('executa ação inline do item e permite recolher ou dispensar o checklist', async () => {
    const user = userEvent.setup()
    const onAction = vi.fn()
    const onDismiss = vi.fn()

    render(
      <OnboardingChecklist
        items={[
          {
            id: 'step-1',
            title: 'Verify domain',
            actionLabel: 'Verify',
            onAction,
          },
        ]}
        collapsible
        onDismiss={onDismiss}
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Verify' }))
    expect(onAction).toHaveBeenCalledTimes(1)

    const collapseBtn = screen.getByRole('button', { name: 'Recolher checklist' })
    expect(collapseBtn).toHaveAttribute('aria-expanded', 'true')

    await user.click(collapseBtn)
    expect(screen.getByRole('button', { name: 'Expandir checklist' })).toHaveAttribute(
      'aria-expanded',
      'false',
    )
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Dispensar checklist' }))
    expect(onDismiss).toHaveBeenCalledTimes(1)
  })
})
