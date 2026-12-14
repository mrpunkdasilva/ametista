import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Search } from 'lucide-react'
import { describe, expect, it } from 'vitest'
import { Accordion } from '../../components/accordion/Accordion'
import { AiStatus } from '../../components/ai-status/AiStatus'
import { Alert } from '../../components/alert/Alert'
import { Avatar } from '../../components/avatar/Avatar'
import { Badge } from '../../components/badge/Badge'
import { Button } from '../../components/button/Button'
import { Card } from '../../components/card/Card'
import { Checkbox } from '../../components/checkbox/Checkbox'
import { Dialog } from '../../components/dialog/Dialog'
import { Divider } from '../../components/divider/Divider'
import { IconButton } from '../../components/icon-button/IconButton'
import { Input } from '../../components/input/Input'
import { Link } from '../../components/link/Link'
import { Pagination } from '../../components/pagination/Pagination'
import { Progress } from '../../components/progress/Progress'
import { PromptSuggestions } from '../../components/prompt-suggestions/PromptSuggestions'
import { RadioGroup } from '../../components/radio-group/RadioGroup'
import { Select } from '../../components/select/Select'
import { Skeleton } from '../../components/skeleton/Skeleton'
import { Switch } from '../../components/switch/Switch'
import { Table } from '../../components/table/Table'
import { Tabs } from '../../components/tabs/Tabs'
import { Textarea } from '../../components/textarea/Textarea'
import { ThemeProvider } from '../../theme/ThemeProvider'
import { skins } from '../../theme/skins'
import { expectNoA11yViolations } from '../a11y'

function Gallery() {
  return (
    <main className="flex flex-col gap-4">
      <h1>Verificação de acessibilidade</h1>
      <Button>Continuar</Button>
      <IconButton label="Buscar" icon={<Search aria-hidden="true" className="size-4" />} />
      <Link href="/catalogo">Ver catálogo</Link>
      <Input label="E-mail" type="email" hint="Usado para contato" />
      <Textarea label="Observações" placeholder="Digite aqui" />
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
      <Accordion
        items={[
          { value: 'faq-1', title: 'Prazo de entrega', content: 'Até 2 dias úteis.' },
        ]}
      />
      <Card>
        <Card.Header>
          <Card.Eyebrow>Destaque</Card.Eyebrow>
          <Card.Title as="h2">Produto exemplo</Card.Title>
        </Card.Header>
        <Card.Content>Conteúdo do cartão</Card.Content>
      </Card>
      <Table regionLabel="Resumo de itens">
        <Table.Caption srOnly>Resumo de itens</Table.Caption>
        <Table.Header>
          <Table.Row>
            <Table.Head>Item</Table.Head>
            <Table.Head numeric>Qtd.</Table.Head>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          <Table.Row>
            <Table.Cell>Vitamina C</Table.Cell>
            <Table.Cell numeric>2</Table.Cell>
          </Table.Row>
        </Table.Body>
      </Table>
      <Divider />
      <div aria-busy="true">
        <Skeleton width={120} height={16} />
      </div>
      <Alert tone="success" title="Salvo">
        Alterações aplicadas.
      </Alert>
      <Badge>Ativo</Badge>
      <Avatar alt="Ana Silva" />
      <AiStatus state="searching" detail="2 fontes" onCancel={() => {}} />
      <PromptSuggestions
        items={[{ id: 'resumo', label: 'Resumir' }]}
        onSelect={() => {}}
      />
      <Progress label="Envio" value={50} />
      <Pagination totalPages={3} />
    </main>
  )
}

describe.each(skins)('acessibilidade no skin %s', (skin) => {
  it('não apresenta violações automáticas do axe (WCAG 2.2 AA)', async () => {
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

  it('Tabs navega entre abas com setas do teclado', async () => {
    const user = userEvent.setup()

    render(
      <Tabs
        label="Seções"
        items={[
          { value: 'a', label: 'Aba A', content: 'Conteúdo A' },
          { value: 'b', label: 'Aba B', content: 'Conteúdo B' },
        ]}
      />,
    )

    await user.tab()
    expect(screen.getByRole('tab', { name: 'Aba A' })).toHaveFocus()

    await user.keyboard('{ArrowRight}')
    const secondTab = screen.getByRole('tab', { name: 'Aba B' })
    expect(secondTab).toHaveFocus()

    await user.keyboard('{Enter}')
    expect(secondTab).toHaveAttribute('aria-selected', 'true')
  })

  it('Accordion alterna expansão via teclado e Pagination atualiza aria-current', async () => {
    const user = userEvent.setup()

    render(
      <div>
        <Accordion items={[{ value: 'p1', title: 'Pergunta 1', content: 'Resposta 1' }]} />
        <Pagination totalPages={3} />
      </div>,
    )

    const trigger = screen.getByRole('button', { name: 'Pergunta 1' })
    expect(trigger).toHaveAttribute('aria-expanded', 'false')

    trigger.focus()
    await user.keyboard('{Enter}')
    expect(trigger).toHaveAttribute('aria-expanded', 'true')

    const page2 = screen.getByRole('button', { name: 'Página 2' })
    await user.click(page2)
    expect(page2).toHaveAttribute('aria-current', 'page')
  })
})
