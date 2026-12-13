import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { AiStatus } from '../../components/ai-status/AiStatus'
import { Alert } from '../../components/alert/Alert'
import { Avatar } from '../../components/avatar/Avatar'
import { Badge } from '../../components/badge/Badge'
import { Button } from '../../components/button/Button'
import { Checkbox } from '../../components/checkbox/Checkbox'
import { Dialog } from '../../components/dialog/Dialog'
import { Input } from '../../components/input/Input'
import { Pagination } from '../../components/pagination/Pagination'
import { Progress } from '../../components/progress/Progress'
import { PromptSuggestions } from '../../components/prompt-suggestions/PromptSuggestions'
import { RadioGroup } from '../../components/radio-group/RadioGroup'
import { Select } from '../../components/select/Select'
import { Switch } from '../../components/switch/Switch'
import { Tabs } from '../../components/tabs/Tabs'
import { ThemeProvider } from '../../theme/ThemeProvider'
import { skins } from '../../theme/skins'
import { expectNoA11yViolations } from '../a11y'

function Gallery() {
  return (
    <main className="flex flex-col gap-4">
      <h1>Verificação de acessibilidade</h1>
      <Button>Continuar</Button>
      <Input label="E-mail" type="email" hint="Usado para contato" />
      <Checkbox label="Aceito os termos" />
      <Switch label="Notificações" />
      <RadioGroup
        label="Entrega"
        options={[
          { label: 'Retirada', value: 'retirada' },
          { label: 'Domicílio', value: 'entrega' },
        ]}
      />
      <Select
        label="Cidade"
        options={[
          { label: 'Francisco Morato', value: 'fm' },
          { label: 'Franco da Rocha', value: 'fr' },
        ]}
      />
      <Tabs
        label="Detalhes"
        items={[
          { value: 'um', label: 'Um', content: 'Primeiro painel' },
          { value: 'dois', label: 'Dois', content: 'Segundo painel' },
        ]}
      />
      <Alert tone="success" title="Salvo">
        Alterações aplicadas.
      </Alert>
      <Badge>Ativo</Badge>
      <Avatar alt="Ana Silva" />
      <AiStatus state="searching" detail="2 fontes" onCancel={() => {}} />
      <PromptSuggestions items={[{ id: 'resumo', label: 'Resumir' }]} onSelect={() => {}} />
      <Progress label="Envio" value={50} />
      <Pagination totalPages={3} />
    </main>
  )
}

describe.each(skins)('acessibilidade no skin %s', (skin) => {
  it('não apresenta violações automáticas do axe', async () => {
    const { container } = render(
      <ThemeProvider skin={skin}>
        <Gallery />
      </ThemeProvider>,
    )

    await expectNoA11yViolations(container)
  })
})

describe('acessibilidade de interação e foco', () => {
  it('Dialog gerencia foco ao abrir e restaura ao fechar com Escape', async () => {
    const user = userEvent.setup()

    render(
      <Dialog title="Confirmar ação" trigger={<Button>Abrir diálogo</Button>}>
        <p>Deseja continuar?</p>
      </Dialog>,
    )

    const trigger = screen.getByRole('button', { name: 'Abrir diálogo' })
    await user.click(trigger)

    const dialog = screen.getByRole('dialog', { name: 'Confirmar ação' })
    expect(dialog).toBeVisible()

    await user.keyboard('{Escape}')
    expect(dialog).not.toBeVisible()
    expect(trigger).toHaveFocus()
  })

  it('RadioGroup não controlado permite seleção e expõe erro', async () => {
    const user = userEvent.setup()

    render(
      <RadioGroup
        label="Plano"
        error="Selecione um plano"
        options={[
          { label: 'Básico', value: 'basic' },
          { label: 'Pro', value: 'pro' },
        ]}
      />,
    )

    const group = screen.getByRole('group', { name: 'Plano' })
    expect(group).toHaveAttribute('aria-invalid', 'true')

    const proRadio = screen.getByRole('radio', { name: 'Pro' })
    await user.click(proRadio)
    expect(proRadio).toBeChecked()
  })

  it('Avatar expõe alt acessível mesmo no fallback de iniciais', () => {
    render(<Avatar alt="Maria Souza" />)

    expect(screen.getByRole('img', { name: 'Maria Souza' })).toBeInTheDocument()
  })
})
