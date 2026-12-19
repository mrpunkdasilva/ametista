import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Home, Search, User } from 'lucide-react'
import { describe, expect, it } from 'vitest'
import { Accordion } from '../../components/accordion/accordion'
import { AiStatus } from '../../components/ai-status/ai-status'
import { Alert } from '../../components/alert/alert'
import { Avatar } from '../../components/avatar/avatar'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card } from '../../components/card/card'
import { Checkbox } from '../../components/checkbox/checkbox'
import { Dialog } from '../../components/dialog/dialog'
import { Divider } from '../../components/divider/divider'
import { IconButton } from '../../components/icon-button/icon-button'
import { Input } from '../../components/input/input'
import { Link } from '../../components/link/link'
import { NotificationButton } from '../../components/notification-button/notification-button'
import { OtpInput } from '../../components/otp-input/otp-input'
import { Pagination } from '../../components/pagination/pagination'
import { Progress } from '../../components/progress/progress'
import { PromptSuggestions } from '../../components/prompt-suggestions/prompt-suggestions'
import { RadioGroup } from '../../components/radio-group/radio-group'
import { Rating } from '../../components/rating/rating'
import { Select } from '../../components/select/select'
import { Skeleton } from '../../components/skeleton/skeleton'
import { Stepper } from '../../components/stepper/stepper'
import { Switch } from '../../components/switch/switch'
import { Table } from '../../components/table/table'
import { Tabs } from '../../components/tabs/tabs'
import { TagInput } from '../../components/tag-input/tag-input'
import { Textarea } from '../../components/textarea/textarea'
import { Carousel } from '../../components/carousel/carousel'
import { ParallaxCarousel } from '../../components/carousel/parallax-carousel'
import { CartButton } from '../../components/cart-button/cart-button'
import { CopyButton } from '../../components/copy-button/copy-button'
import { EmptyState } from '../../components/empty-state/empty-state'
import { ChatInput } from '../../sections/chat/chat-input'
import { ModelSelector } from '../../sections/ai/model-selector'
import { BankCard } from '../../sections/banking/bank-card'
import { BankCard3D } from '../../sections/banking/bank-card-3d'
import { KeyValueList } from '../../sections/data/key-value-list'
import { StatCard } from '../../sections/data/stat-card'
import { Footer } from '../../sections/footers/footer'
import { AnnouncementBar, Header } from '../../sections/headers/header'
import { SubHeader } from '../../sections/headers/sub-header'
import { Hero } from '../../sections/heroes/hero'
import { BentoGrid } from '../../sections/layouts/bento-grid'
import { Section } from '../../sections/layouts/section'
import { SplitLayout } from '../../sections/layouts/split-layout'
import { Logo } from '../../sections/logos/logo'
import { LogoCloud } from '../../sections/logos/logo-cloud'
import { AvatarMenu } from '../../sections/menus/avatar-menu'
import { HamburgerMenu } from '../../sections/menus/hamburger-menu'
import { BottomNavigation } from '../../sections/navigation/bottom-navigation'
import { Breadcrumb } from '../../sections/navigation/breadcrumb'
import { FilterNavigation } from '../../sections/navigation/filter-navigation'
import { QuickDock } from '../../sections/navigation/quick-dock'
import { SidebarNavigation } from '../../sections/navigation/sidebar-navigation'
import { TableOfContents } from '../../sections/navigation/table-of-contents'
import { TopNavigation } from '../../sections/navigation/top-navigation'
import { MedicationCard } from '../../sections/pharmacy/medication-card'
import { PrescriptionBadge } from '../../sections/pharmacy/prescription-badge'
import { ThemeProvider } from '../../theme/ThemeProvider'
import { skins } from '../../theme/skins'
import { expectNoA11yViolations } from '../a11y'

function Gallery() {
  return (
    <div>
      <Header
        brand={<Logo name="Ametista" href="#inicio" />}
        announcement={<AnnouncementBar>Nova versão disponível</AnnouncementBar>}
        navigation={
          <TopNavigation
            items={[
              { id: 'home', label: 'Início', href: '#inicio', active: true },
              { id: 'docs', label: 'Documentação', href: '#docs' },
            ]}
          />
        }
        actions={
          <div className="flex items-center gap-2">
            <CartButton items={[{ id: '1', name: 'Dipirona', quantity: 1, price: 'R$ 12,90' }]} />
            <NotificationButton notifications={[{ id: '1', title: 'Aviso do sistema' }]} />
            <AvatarMenu
              user={{ name: 'Ana Silva', email: 'ana@opala.dev', initials: 'AS' }}
              items={[{ id: 'profile', label: 'Perfil', onSelect: () => {} }]}
            />
          </div>
        }
        mobileMenu={
          <HamburgerMenu items={[{ id: 'home', label: 'Início', href: '#inicio', active: true }]} />
        }
      />
      <main className="flex flex-col gap-4">
        <SubHeader title="Catálogo" description="Visão geral dos componentes" />
        <Breadcrumb
          items={[
            { id: 'home', label: 'Início', href: '#inicio' },
            { id: 'a11y', label: 'Acessibilidade', current: true },
          ]}
        />
        <Hero>
          <Hero.Content>
            <Hero.Eyebrow>Novidade</Hero.Eyebrow>
            <Hero.Title as="h2">Verificação de acessibilidade</Hero.Title>
            <Hero.Description>Componentes acessíveis para produtos digitais.</Hero.Description>
            <Hero.Actions>
              <Button>Começar</Button>
            </Hero.Actions>
          </Hero.Content>
        </Hero>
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
          items={[{ value: 'faq-1', title: 'Prazo de entrega', content: 'Até 2 dias úteis.' }]}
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
        <PromptSuggestions items={[{ id: 'resumo', label: 'Resumir' }]} onSelect={() => {}} />
        <Progress label="Envio" value={50} />
        <Pagination totalPages={3} />
        <LogoCloud
          title="Parceiros"
          logos={[
            {
              id: 'opala',
              name: 'Opala',
              logo: <Logo name="Opala" preset="prism" tone="foreground" />,
            },
            { id: 'ametista', name: 'Ametista', logo: <Logo name="Ametista" tone="foreground" /> },
          ]}
        />
        <Section title="Grade modular">
          <SplitLayout primary={<p>Coluna 1</p>} secondary={<p>Coluna 2</p>} />
          <BentoGrid columns={2}>
            <BentoGrid.Item colSpan={2}>Bloco destaque</BentoGrid.Item>
          </BentoGrid>
        </Section>
        <EmptyState title="Sem itens" description="Adicione um item para começar." />
        <Stepper
          steps={[
            { id: '1', title: 'Dados' },
            { id: '2', title: 'Envio' },
          ]}
          currentStep={0}
        />
        <OtpInput label="Código de verificação" length={4} />
        <TagInput label="Etiquetas" defaultTags={['React']} />
        <Rating label="Avaliação" defaultValue={4} />
        <CopyButton value="123456" />
        <StatCard label="Pedidos" value="128" change="+12%" trend="up" />
        <KeyValueList items={[{ label: 'Status', value: 'Ativo' }]} />
        <ModelSelector
          options={[
            { id: 'precise', name: 'Preciso', description: 'Respostas diretas.' },
            { id: 'creative', name: 'Criativo', description: 'Mais variação.' },
          ]}
        />
        <ChatInput onSend={() => {}} />
        <BankCard holderName="ANA SILVA" last4="4242" expiry="12/28" />
        <BankCard3D holderName="ANA SILVA" last4="9014" expiry="11/28" />
        <ParallaxCarousel
          ariaLabel="Cartões em destaque"
          items={[<div key="1">Slide A</div>, <div key="2">Slide B</div>]}
        />
        <PrescriptionBadge type="simple" />
        <MedicationCard name="Vitamina C 500mg" price="R$ 24,90" prescription="none" />
        <Carousel
          ariaLabel="Destaques"
          items={[<div key="1">Slide 1</div>, <div key="2">Slide 2</div>]}
        />
        <SidebarNavigation
          groups={[
            { id: 'g1', title: 'Menu', items: [{ id: 'i1', label: 'Item 1', active: true }] },
          ]}
        />
        <TableOfContents activeId="s1" items={[{ id: 's1', label: 'Introdução' }]} />
        <QuickDock
          items={[{ id: 'q1', label: 'Início', icon: <Home aria-hidden="true" />, active: true }]}
        />
        <FilterNavigation items={[{ id: 'f1', label: 'Todos', count: 5, active: true }]} />
        <BottomNavigation
          items={[
            {
              id: 'home',
              label: 'Início',
              href: '#inicio',
              icon: <Home aria-hidden="true" />,
              active: true,
            },
            { id: 'profile', label: 'Perfil', href: '#perfil', icon: <User aria-hidden="true" /> },
          ]}
        />
      </main>
      <Footer
        brand={<span>Ametista</span>}
        columns={[{ title: 'Produto', links: [{ label: 'Componentes', href: '#componentes' }] }]}
        copyright="© 2026 Opala"
      />
    </div>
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
