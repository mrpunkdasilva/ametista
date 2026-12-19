import type { Meta, StoryObj } from '@storybook/react-vite'
import { Section } from '../layouts/section'
import { AgencyLandingKit } from './agency-landing-kit'
import { ExternalShowcaseTemplate } from './external-showcase-template'
import { LocalStoreAdmin } from './local-store-admin'
import { OpalaCrmWorkspace } from './opala-crm-workspace'
import { QuoteListCatalog } from './quote-list-catalog'

const meta: Meta = {
  title: 'Solutions/Opala/Opala Accelerators',
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Real-world local commerce, SEO showcase, lean store administration, 4P CRM curation, and agency landing accelerators built for Opala Consultoria projects.',
      },
    },
  },
}

export default meta

type Story = StoryObj

export const QuoteListCatalogStory: Story = {
  name: 'QuoteListCatalog (Depósito Ebenezer)',
  render: () => (
    <Section>
      <QuoteListCatalog
        stores={[
          {
            id: 'centro',
            name: 'Unidade Centro',
            address: 'Av. Brasil, 1450 - Centro',
            hours: 'Seg–Sex 07h30–18h | Sáb 08h–13h',
            phone: '(11) 3344-1000',
            whatsappNumber: '5511999991000',
            distanceLabel: '1,2 km',
          },
          {
            id: 'sul',
            name: 'Unidade Zona Sul',
            address: 'Rua das Palmeiras, 320 - Vila Nova',
            hours: 'Seg–Sáb 08h–18h',
            phone: '(11) 3344-2000',
            whatsappNumber: '5511999992000',
            distanceLabel: '3,8 km',
          },
          {
            id: 'norte',
            name: 'Unidade Distrito Industrial',
            address: 'Rod. Anhanguera, km 42',
            hours: 'Seg–Sex 07h–17h30',
            phone: '(11) 3344-3000',
            whatsappNumber: '5511999993000',
            distanceLabel: '7,4 km',
          },
        ]}
        materials={[
          {
            id: 'cimento-cp2',
            name: 'Cimento CP-II 50kg',
            category: 'Básicos',
            unit: 'saco',
            unitLabel: 'saco',
            price: 34.9,
            coveragePerUnit: 5,
            coverageLabel: '5 m² por saco',
            sku: 'CIM-050',
          },
          {
            id: 'porcelanato-acetinado',
            name: 'Porcelanato Acetinado 60x60',
            category: 'Pisos e Revestimentos',
            unit: 'caixa',
            unitLabel: 'caixa',
            price: 89.9,
            coveragePerUnit: 2.16,
            coverageLabel: '2,16 m² por caixa',
            sku: 'POR-6060',
          },
          {
            id: 'tubo-pvc-100',
            name: 'Tubo PVC Esgoto 100mm (6m)',
            category: 'Hidráulica',
            unit: 'unidade',
            unitLabel: 'barra 6m',
            price: 68.5,
            sku: 'HID-100',
          },
        ]}
      />
    </Section>
  ),
}

export const ExternalShowcaseStory: Story = {
  name: 'ExternalShowcaseTemplate (Bafini Ofertas)',
  render: () => (
    <Section>
      <ExternalShowcaseTemplate
        title="Kit Organização Térmica 4 Peças"
        subtitle="Conjunto hermético com trava dupla, livre de BPA e pronto para envio imediato."
        category="Casa & Cozinha"
        price="R$ 149,90"
        originalPrice="R$ 199,90"
        paymentNote="ou 3x de R$ 49,96 sem juros no checkout seguro"
        badgeLabel="-25% OFF"
        highlights={[
          'Vedação hermética que conserva alimentos por até 3x mais tempo',
          'Material livre de BPA compatível com freezer e micro-ondas',
          'Nota fiscal emitida e despacho em até 24 horas úteis',
        ]}
        ratingValue={4.8}
        reviewCount={142}
        reviews={[
          {
            id: 'rev-1',
            author: 'Mariana Souza',
            city: 'Campinas, SP',
            rating: 5,
            comment: 'Chegou super bem embalado e a vedação realmente não vaza.',
          },
          {
            id: 'rev-2',
            author: 'Carlos Henrique',
            city: 'Sorocaba, SP',
            rating: 5,
            comment: 'Entrega rápida e ótimo custo-benefício.',
          },
        ]}
        shippingRules={[
          {
            id: 'ship-1',
            title: 'Frete grátis acima de R$ 199,00',
            description: 'Envio expresso para todo o Sudeste com código de rastreio.',
          },
          {
            id: 'ship-2',
            title: 'Despacho no mesmo dia útil',
            description: 'Pedidos aprovados até as 14h seguem na coleta do mesmo dia.',
          },
        ]}
        checkoutUrl="https://checkout.example.com/kit-termico"
        whatsappUrl="https://wa.me/5511999994000?text=Tenho%20duvidas%20sobre%20o%20Kit%20Termico"
      />
    </Section>
  ),
}

export const LocalStoreAdminStory: Story = {
  name: 'LocalStoreAdmin (Farma Naldo)',
  render: () => (
    <Section>
      <LocalStoreAdmin
        storeName="Farma Naldo"
        whatsappNumber="5511999995000"
        initialProducts={[
          {
            id: 'p1',
            name: 'Dipirona Sódica 500mg (20 comp.)',
            category: 'Analgésicos',
            price: 9.9,
            unit: 'cx',
            available: true,
            highlighted: true,
          },
          {
            id: 'p2',
            name: 'Vitamina C Efervescente 1g',
            category: 'Vitaminas',
            price: 22.5,
            unit: 'tubo',
            available: true,
            highlighted: false,
          },
          {
            id: 'p3',
            name: 'Protetor Solar FPS 50',
            category: 'Dermocosméticos',
            price: 54.9,
            unit: 'frasco',
            available: false,
            highlighted: false,
          },
        ]}
        initialOrders={[
          {
            id: 'ord-101',
            customerName: 'Ana Paula',
            neighborhood: 'Centro',
            itemsSummary: '2x Dipirona 500mg, 1x Vitamina C',
            total: 42.3,
            status: 'recebido',
            receivedAt: 'Hoje, 10:15',
          },
          {
            id: 'ord-102',
            customerName: 'Roberto Lima',
            neighborhood: 'Vila Nova',
            itemsSummary: '1x Vitamina C Efervescente',
            total: 22.5,
            status: 'confirmado',
            receivedAt: 'Hoje, 09:40',
          },
        ]}
      />
    </Section>
  ),
}

export const OpalaCrmWorkspaceStory: Story = {
  name: 'OpalaCrmWorkspace (app-crm 4P)',
  render: () => (
    <Section>
      <OpalaCrmWorkspace
        leads={[
          {
            id: 'lead-1',
            companyName: 'Depósito São Jorge',
            segment: 'Materiais de Construção',
            city: 'Jundiaí, SP',
            whatsappNumber: '5511999996001',
            matrixScore: 5,
            priority: 'P1',
            verdict: 'GO',
            score: 88,
            grade: 'A',
            naoContatar: false,
            dossier: [
              {
                id: 'dos-1',
                pillar: 'Presença Digital',
                title: 'Catálogo apenas em PDF no Instagram',
                summary: 'Clientes pedem orçamento sem especificação de m² ou unidade.',
                tag: 'fato',
              },
              {
                id: 'dos-2',
                pillar: 'Potencial de Conversão',
                title: 'Calculadora de sacos/m² reduz tempo de balcão',
                summary: 'Estimativa de ganho de 30% na velocidade de resposta no WhatsApp.',
                tag: 'hipótese',
              },
              {
                id: 'dos-3',
                pillar: 'Operação Multiunidade',
                title: 'Segunda filial em bairro vizinho',
                summary: 'Validar se o estoque e os horários são independentes.',
                tag: 'a confirmar',
              },
            ],
            cadence: [
              {
                id: 'cad-1',
                stepLabel: 'Toque 1 — Diagnóstico consultivo',
                channelNote: 'WhatsApp inicial',
                messageTemplate:
                  'Olá! Vi que o Depósito São Jorge atende pedidos pelo WhatsApp. Montamos um modelo de lista de orçamento com calculadora de m² que economiza tempo da equipe.',
                sent: false,
              },
            ],
          },
          {
            id: 'lead-2',
            companyName: 'Clínica Vida Plena',
            segment: 'Estética & Saúde',
            city: 'Campinas, SP',
            whatsappNumber: '5511999996002',
            matrixScore: 2,
            priority: 'P3',
            verdict: 'NO-GO',
            score: 41,
            grade: 'C',
            naoContatar: true,
            dossier: [
              {
                id: 'dos-4',
                pillar: 'LGPD / Opt-out',
                title: 'Solicitou não receber mensagens comerciais',
                summary: 'Registrado em atendimento anterior.',
                tag: 'fato',
              },
            ],
            cadence: [
              {
                id: 'cad-2',
                stepLabel: 'Toque 1 — Bloqueado',
                channelNote: 'Bloqueado',
                messageTemplate: 'Mensagem indisponível devido ao bloqueio nao-contatar.',
                sent: false,
              },
            ],
          },
        ]}
      />
    </Section>
  ),
}

export const AgencyLandingKitStory: Story = {
  name: 'AgencyLandingKit (landing-opala)',
  render: () => (
    <Section>
      <AgencyLandingKit
        whatsappNumber="5511999997000"
        portfolioCases={[
          {
            id: 'case-1',
            segment: 'Farmácia',
            clientName: 'Farma Naldo',
            summary: 'Catálogo público sem login conectado ao WhatsApp + painel /gestao enxuto.',
            outcomeMetric: '+42% pedidos organizados',
          },
          {
            id: 'case-2',
            segment: 'Depósito',
            clientName: 'Depósito Ebenezer',
            summary: 'Seletor de 3 lojas, calculadora de m² e lista de orçamento formatada.',
            outcomeMetric: '3 unidades integradas',
          },
          {
            id: 'case-3',
            segment: 'Pizzaria',
            clientName: 'Vila Trieste',
            summary: 'Cardápio meio a meio com taxa por bairro e envio direto no WhatsApp.',
            outcomeMetric: 'Checkout em 45s',
          },
          {
            id: 'case-4',
            segment: 'Estética',
            clientName: 'Studio Lumière',
            summary: 'Vitrine local com prova social verificada e pré-agendamento consultivo.',
            outcomeMetric: '2,4x mais agendamentos',
          },
        ]}
        tiers={[
          {
            id: 'tier-start',
            name: 'Vitrine Express',
            price: 'R$ 1.490',
            deliveryWindow: '7 dias úteis',
            description:
              'Página SEO local com prova social e botão direto para WhatsApp ou checkout externo.',
            features: [
              'Domínio próprio e SEO local',
              'Prova social verificada',
              'Botão direto para WhatsApp',
            ],
          },
          {
            id: 'tier-mvp',
            name: 'Catálogo + /gestao',
            price: 'R$ 2.990',
            deliveryWindow: '14 dias úteis',
            description:
              'Catálogo sem login com sacola/orçamento WhatsApp e painel administrativo enxuto.',
            features: [
              'Catálogo rápido sem cadastro',
              'Painel /gestao com CRUD e métricas',
              'Mensagem de pedido formatada',
            ],
            recommended: true,
          },
          {
            id: 'tier-scale',
            name: 'Multiunidade Pro',
            price: 'R$ 4.490',
            deliveryWindow: '21 dias úteis',
            description:
              'Estrutura para múltiplas lojas, calculadoras técnicas e integrações sob medida.',
            features: [
              'Seletor de lojas por região',
              'Calculadoras de m²/unidades',
              'Acompanhamento mensal 4P',
            ],
          },
        ]}
        localProofs={[
          {
            id: 'proof-1',
            businessName: 'Farma Naldo',
            city: 'São Paulo, SP',
            quote:
              'Nossos clientes montam a sacola sem precisar criar senha e já chega tudo pronto no balcão.',
            resultBadge: 'Implantado em 10 dias',
          },
          {
            id: 'proof-2',
            businessName: 'Depósito Ebenezer',
            city: 'Guarulhos, SP',
            quote: 'Cada cliente já escolhe a loja mais próxima e envia a lista calculada.',
            resultBadge: '3 lojas ativas',
          },
        ]}
      />
    </Section>
  ),
}
