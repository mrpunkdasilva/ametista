import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { AgencyLandingKit } from './agency-landing-kit'
import { ExternalShowcaseTemplate } from './external-showcase-template'
import { LocalStoreAdmin } from './local-store-admin'
import { OpalaCrmWorkspace } from './opala-crm-workspace'
import { QuoteListCatalog } from './quote-list-catalog'

describe('Opala Accelerators (Section 11)', () => {
  it('QuoteListCatalog calculates units from area, builds quote list, and passes axe-core', async () => {
    const user = userEvent.setup()
    const onQuoteChange = vi.fn()

    const { container } = render(
      <QuoteListCatalog
        stores={[
          {
            id: 'centro',
            name: 'Unidade Centro',
            address: 'Av. Brasil, 100',
            hours: 'Seg-Sex 08h-18h',
            phone: '(11) 3000-1000',
            whatsappNumber: '5511999991000',
          },
          {
            id: 'sul',
            name: 'Unidade Sul',
            address: 'Rua das Flores, 200',
            hours: 'Seg-Sab 08h-17h',
            phone: '(11) 3000-2000',
            whatsappNumber: '5511999992000',
          },
          {
            id: 'norte',
            name: 'Unidade Norte',
            address: 'Rod. Norte, km 10',
            hours: 'Seg-Sex 07h-17h',
            phone: '(11) 3000-3000',
            whatsappNumber: '5511999993000',
          },
        ]}
        materials={[
          {
            id: 'porcelanato',
            name: 'Porcelanato 60x60',
            category: 'Pisos',
            unit: 'caixa',
            unitLabel: 'caixa',
            price: 100,
            coveragePerUnit: 2,
            coverageLabel: '2 m² por caixa',
          },
        ]}
        onQuoteChange={onQuoteChange}
      />,
    )

    await expectNoA11yViolations(container)

    const areaInput = screen.getByLabelText('Área ou medida para Porcelanato 60x60')
    await user.type(areaInput, '5')
    expect(screen.getByText('Sugestão: 3 caixa')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Adicionar 3 caixa ao orçamento' }))
    expect(onQuoteChange).toHaveBeenCalledTimes(1)
    expect(screen.getByText('1 itens')).toBeInTheDocument()

    const waLink = screen.getByRole('link', { name: /Enviar orçamento no WhatsApp/i })
    expect(waLink).toHaveAttribute('href', expect.stringContaining('https://wa.me/5511999991000'))
  })

  it('ExternalShowcaseTemplate renders SEO heading, social proof, shipping rules, and external CTAs', async () => {
    const { container } = render(
      <ExternalShowcaseTemplate
        title="Kit Térmico Premium"
        subtitle="Conservação térmica prolongada para o dia a dia."
        price="R$ 149,90"
        highlights={['Vedação dupla', 'Envio em 24h']}
        ratingValue={4.9}
        reviewCount={87}
        reviews={[
          {
            id: 'r1',
            author: 'João Silva',
            rating: 5,
            comment: 'Excelente acabamento e entrega rápida.',
          },
        ]}
        shippingRules={[
          {
            id: 's1',
            title: 'Frete fixo regional',
            description: 'Entrega em até 3 dias úteis.',
          },
        ]}
        checkoutUrl="https://checkout.example.com/kit"
        whatsappUrl="https://wa.me/5511999994000"
      />,
    )

    expect(
      screen.getByRole('heading', { level: 1, name: 'Kit Térmico Premium' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Frete fixo regional')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Comprar no checkout seguro/i })).toHaveAttribute(
      'href',
      'https://checkout.example.com/kit',
    )
    expect(screen.getByRole('link', { name: /Tirar dúvidas no WhatsApp/i })).toHaveAttribute(
      'href',
      'https://wa.me/5511999994000',
    )

    await expectNoA11yViolations(container)
  })

  it('LocalStoreAdmin supports public WhatsApp bag and /gestao admin CRUD + order queue', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <LocalStoreAdmin
        storeName="Farma Naldo"
        whatsappNumber="5511999995000"
        initialProducts={[
          {
            id: 'dipirona',
            name: 'Dipirona 500mg',
            category: 'Analgésicos',
            price: 10,
            unit: 'cx',
            available: true,
            highlighted: true,
          },
        ]}
        initialOrders={[
          {
            id: 'ord-1',
            customerName: 'Ana',
            neighborhood: 'Centro',
            itemsSummary: '1x Dipirona 500mg',
            total: 10,
            status: 'recebido',
            receivedAt: '10:00',
          },
        ]}
      />,
    )

    await expectNoA11yViolations(container)

    await user.click(screen.getByRole('button', { name: 'Adicionar à sacola' }))
    expect(screen.getByText('1 itens')).toBeInTheDocument()

    await user.click(screen.getByRole('tab', { name: 'Painel /gestao' }))
    expect(screen.getByText('Produtos ativos')).toBeInTheDocument()
    expect(screen.getByText('Fila de Pedidos Recebidos')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Confirmar pedido' }))
    expect(screen.getByText('Confirmado')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Novo produto' }))
    await user.type(screen.getByLabelText(/Nome do produto/i), 'Vitamina C')
    await user.type(screen.getByLabelText(/Preço/i), '25')
    await user.click(screen.getByRole('button', { name: 'Salvar produto' }))

    expect(screen.getByText('Vitamina C')).toBeInTheDocument()
  })

  it('OpalaCrmWorkspace displays 4P matrix, verdict, score/grade, dossier tags, and enforces nao-contatar lock', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <OpalaCrmWorkspace
        leads={[
          {
            id: 'l1',
            companyName: 'Depósito Alfa',
            segment: 'Construção',
            city: 'São Paulo',
            whatsappNumber: '5511999996001',
            matrixScore: 5,
            priority: 'P1',
            verdict: 'GO',
            score: 90,
            grade: 'A',
            naoContatar: false,
            dossier: [
              {
                id: 'd1',
                pillar: 'Canal',
                title: 'Atende via WhatsApp',
                summary: 'Confirmado no site oficial.',
                tag: 'fato',
              },
              {
                id: 'd2',
                pillar: 'Demanda',
                title: 'Alto volume de orçamentos',
                summary: 'Inferido pelo movimento local.',
                tag: 'hipótese',
              },
              {
                id: 'd3',
                pillar: 'Filiais',
                title: 'Segunda unidade',
                summary: 'Validar telefone direto.',
                tag: 'a confirmar',
              },
            ],
            cadence: [
              {
                id: 'c1',
                stepLabel: 'Toque 1',
                channelNote: 'WhatsApp',
                messageTemplate: 'Olá, Depósito Alfa!',
              },
            ],
          },
        ]}
      />,
    )

    expect(screen.getByText('Matriz 5/6 (P1)')).toBeInTheDocument()
    expect(screen.getAllByText('GO').length).toBeGreaterThanOrEqual(1)
    expect(screen.getByText('Score 90 • Grade A')).toBeInTheDocument()
    expect(screen.getByText('[fato]')).toBeInTheDocument()
    expect(screen.getByText('[hipótese]')).toBeInTheDocument()
    expect(screen.getByText('[a confirmar]')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Abrir no WhatsApp/i })).toBeInTheDocument()

    await expectNoA11yViolations(container)

    await user.click(screen.getByRole('switch', { name: /Bloqueio nao-contatar/i }))
    expect(screen.getByRole('alert')).toHaveTextContent('Bloqueio LGPD ativo: nao-contatar')
    expect(screen.queryByRole('link', { name: /Abrir no WhatsApp/i })).not.toBeInTheDocument()
  })

  it('AgencyLandingKit filters segment portfolio, selects MVP tier, and builds WhatsApp pre-qualification', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <AgencyLandingKit
        whatsappNumber="5511999997000"
        portfolioCases={[
          {
            id: 'c1',
            segment: 'Farmácia',
            clientName: 'Farma Naldo',
            summary: 'Catálogo sem login',
            outcomeMetric: '+42% pedidos',
          },
          {
            id: 'c2',
            segment: 'Depósito',
            clientName: 'Depósito Ebenezer',
            summary: 'Orçamento multiunidade',
            outcomeMetric: '3 lojas',
          },
        ]}
        tiers={[
          {
            id: 't1',
            name: 'Vitrine Express',
            price: 'R$ 1.490',
            deliveryWindow: '7 dias',
            description: 'Página SEO local',
            features: ['SEO local'],
          },
        ]}
        localProofs={[
          {
            id: 'lp1',
            businessName: 'Farma Naldo',
            city: 'São Paulo',
            quote: 'Fluxo simples para o cliente.',
            resultBadge: '10 dias',
          },
        ]}
      />,
    )

    await expectNoA11yViolations(container)

    await user.click(screen.getByRole('button', { name: 'Depósito' }))
    expect(screen.getByText('Depósito Ebenezer')).toBeInTheDocument()
    expect(screen.queryByText('Farma Naldo', { selector: 'h3' })).not.toBeInTheDocument()

    await user.type(screen.getByLabelText('Nome do negócio'), 'Loja Teste')
    const waLink = screen.getByRole('link', { name: /Iniciar conversa no WhatsApp/i })
    expect(waLink).toHaveAttribute('href', expect.stringContaining('Loja%20Teste'))
  })
})
