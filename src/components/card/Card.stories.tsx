import type { Meta, StoryObj } from '@storybook/react-vite'
import { Check, Heart, MoreVertical, Pencil, RefreshCw, Sparkles, Star } from 'lucide-react'
import { fn } from 'storybook/test'
import { Badge } from '../badge/Badge'
import { Button } from '../button/Button'
import { IconButton } from '../icon-button/IconButton'
import { Link } from '../link/Link'
import { Menu } from '../menu/Menu'
import { Skeleton } from '../skeleton/Skeleton'
import { Card, CardDescription } from './Card'

const bottleImage = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" fill="none">
    <defs>
      <linearGradient id="bg1" x1="0" y1="0" x2="640" y2="360" gradientUnits="userSpaceOnUse">
        <stop stop-color="#f6f4fb"/>
        <stop offset="1" stop-color="#ede9fe"/>
      </linearGradient>
    </defs>
    <rect width="640" height="360" fill="url(#bg1)"/>
    <circle cx="320" cy="186" r="112" fill="#6d28d9" fill-opacity="0.1"/>
    <ellipse cx="320" cy="284" rx="84" ry="14" fill="#201733" fill-opacity="0.1"/>
    <rect x="256" y="102" width="128" height="174" rx="22" fill="#ffffff" stroke="#6d28d9" stroke-width="5"/>
    <rect x="284" y="72" width="72" height="34" rx="8" fill="#5b21b6"/>
    <rect x="274" y="138" width="92" height="82" rx="10" fill="#f6f4fb"/>
    <rect x="288" y="156" width="64" height="12" rx="6" fill="#6d28d9"/>
    <rect x="288" y="178" width="46" height="8" rx="4" fill="#bdb2d6"/>
    <rect x="288" y="194" width="54" height="8" rx="4" fill="#ded8ea"/>
  </svg>`,
)}`

const serumImage = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" fill="none">
    <defs>
      <linearGradient id="bg2" x1="0" y1="0" x2="400" y2="400" gradientUnits="userSpaceOnUse">
        <stop stop-color="#fff1eb"/>
        <stop offset="1" stop-color="#ffe4ec"/>
      </linearGradient>
    </defs>
    <rect width="400" height="400" fill="url(#bg2)"/>
    <circle cx="200" cy="204" r="120" fill="#be3c6b" fill-opacity="0.1"/>
    <ellipse cx="200" cy="316" rx="70" ry="12" fill="#3d2029" fill-opacity="0.12"/>
    <rect x="148" y="134" width="104" height="174" rx="20" fill="#ffffff" stroke="#be3c6b" stroke-width="5"/>
    <rect x="180" y="96" width="40" height="40" rx="8" fill="#be3c6b"/>
    <rect x="192" y="74" width="16" height="26" rx="8" fill="#8b244d"/>
    <rect x="166" y="172" width="68" height="72" rx="8" fill="#fff1eb"/>
    <circle cx="200" cy="208" r="16" fill="#be3c6b" fill-opacity="0.22"/>
  </svg>`,
)}`

const meta = {
  title: 'Componentes/Exibição de dados/Card',
  component: Card,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Cartão semântico com hierarquia em camadas (`Eyebrow`, `Title`, `Description`, `MediaFrame`, `Content`, `Footer`), variantes (`elevated`, `outlined`, `filled`, `interactive`), formatos (`square`, `sm`, `md`, `lg`) e padrões para catálogo de produtos e fluxos de IA.',
      },
    },
  },
} satisfies Meta<typeof Card>

export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {
  render: () => (
    <Card className="w-full max-w-sm">
      <Card.Header>
        <Card.Eyebrow>Analgésico · Genérico</Card.Eyebrow>
        <Card.Title>Dipirona Monoidratada 500 mg</Card.Title>
        <CardDescription>Caixa com 20 comprimidos</CardDescription>
      </Card.Header>
      <Card.Content className="flex flex-col gap-3">
        <p className="text-sm text-am-muted">
          Alívio rápido de dores e febre. Consulte a bula antes de administrar.
        </p>
        <div className="flex items-baseline gap-2 tabular-nums">
          <span className="text-xl font-bold text-am-foreground">R$ 12,90</span>
          <span className="text-xs text-am-muted line-through">R$ 18,50</span>
        </div>
      </Card.Content>
      <Card.Footer>
        <Button variant="secondary" fullWidth>
          Ver bula
        </Button>
        <Button fullWidth>Adicionar</Button>
      </Card.Footer>
    </Card>
  ),
}

export const CatalogoDeProdutos: Story = {
  render: () => (
    <div className="grid gap-5 md:grid-cols-2">
      <Card variant="elevated" shape="lg" className="w-full max-w-sm">
        <Card.MediaFrame
          topLeft={
            <Badge tone="primary" appearance="solid">
              -20% hoje
            </Badge>
          }
          topRight={
            <IconButton
              label="Favoritar produto"
              variant="secondary"
              size="sm"
              className="rounded-am-full"
              icon={<Heart aria-hidden="true" className="size-4" />}
              onClick={fn()}
            />
          }
        >
          <Card.Media
            src={bottleImage}
            alt="Frasco de Vitamina C 1000 mg com 60 cápsulas"
            width={640}
            height={360}
            aspectRatio="16/9"
          />
        </Card.MediaFrame>
        <Card.Header>
          <div className="flex items-center justify-between gap-2">
            <Card.Eyebrow>Suplementos · Opala</Card.Eyebrow>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-am-foreground tabular-nums">
              <Star aria-hidden="true" className="size-3.5 fill-am-warning text-am-warning" />
              4,9 (128)
            </span>
          </div>
          <Card.Title>Vitamina C 1000 mg + Zinco</Card.Title>
          <CardDescription>60 cápsulas · Uso diário</CardDescription>
        </Card.Header>
        <Card.Content className="flex flex-col gap-3">
          <div className="flex flex-col gap-0.5 tabular-nums">
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-am-foreground">R$ 49,90</span>
              <span className="text-xs text-am-muted line-through">R$ 62,90</span>
            </div>
            <span className="text-xs text-am-muted">ou 3x de R$ 16,63 sem juros</span>
          </div>
        </Card.Content>
        <Card.Footer className="flex-row items-center">
          <Button fullWidth>Adicionar ao carrinho</Button>
          <Menu
            align="end"
            trigger={
              <IconButton
                label="Mais ações do produto"
                variant="tertiary"
                icon={<MoreVertical aria-hidden="true" className="size-4" />}
              />
            }
            items={[
              {
                id: 'ai-compare',
                label: 'Comparar com IA',
                icon: <Sparkles aria-hidden="true" className="size-4" />,
                onSelect: fn(),
              },
              {
                id: 'details',
                label: 'Ver composição',
                onSelect: fn(),
              },
            ]}
          />
        </Card.Footer>
      </Card>

      <Card orientation="horizontal" variant="outlined" shape="md" className="w-full max-w-xl">
        <Card.MediaFrame className="sm:w-44" topLeft={<Badge tone="success">Em estoque</Badge>}>
          <Card.Media
            src={serumImage}
            alt="Frasco de Sérum Facial Hidratante com conta-gotas"
            width={400}
            height={400}
            aspectRatio="1/1"
            className="h-full"
          />
        </Card.MediaFrame>
        <div className="flex flex-1 flex-col">
          <Card.Header>
            <Card.Eyebrow>Dermocosméticos</Card.Eyebrow>
            <Card.Title>Sérum Hidratante Ácido Hialurônico</Card.Title>
            <CardDescription>30 ml · Toque seco</CardDescription>
          </Card.Header>
          <Card.Content className="flex flex-col justify-between gap-3">
            <p className="line-clamp-2 text-sm text-am-muted">
              Hidratação profunda sem obstruir os poros, ideal para rotina diurna e noturna.
            </p>
            <div className="flex items-baseline gap-2 tabular-nums">
              <span className="text-xl font-bold text-am-foreground">R$ 74,90</span>
              <span className="text-xs text-am-success">Frete grátis</span>
            </div>
          </Card.Content>
          <Card.Footer>
            <Button size="sm" fullWidth>
              Comprar agora
            </Button>
          </Card.Footer>
        </div>
      </Card>
    </div>
  ),
}

export const CardsDeIA: Story = {
  render: () => (
    <div className="grid gap-5 md:grid-cols-2">
      <Card variant="outlined" shape="lg" className="w-full max-w-md">
        <Card.Header>
          <div className="flex items-center justify-between gap-2">
            <Badge tone="primary">
              <Sparkles aria-hidden="true" className="size-3.5" />
              Síntese verificada
            </Badge>
            <span className="text-xs text-am-muted">2 fontes citadas</span>
          </div>
          <Card.Title as="h2">Recomendação de reposição</Card.Title>
          <CardDescription>Baseada no histórico dos últimos 30 dias</CardDescription>
        </Card.Header>
        <Card.Content className="flex flex-col gap-2 text-sm text-am-foreground">
          <ul className="list-disc space-y-1 pl-4 text-am-muted">
            <li>Vitamina C 1000 mg atingiu estoque mínimo em 2 filiais.</li>
            <li>Sugestão de pedido: 120 unidades para cobertura de 21 dias.</li>
          </ul>
        </Card.Content>
        <Card.Footer>
          <Button size="sm" startIcon={<Check aria-hidden="true" className="size-4" />}>
            Aprovar pedido
          </Button>
          <Button
            size="sm"
            variant="secondary"
            startIcon={<Pencil aria-hidden="true" className="size-4" />}
          >
            Ajustar
          </Button>
          <IconButton
            label="Gerar novamente"
            size="sm"
            variant="tertiary"
            icon={<RefreshCw aria-hidden="true" className="size-4" />}
            onClick={fn()}
          />
        </Card.Footer>
      </Card>

      <Card variant="filled" shape="lg" className="w-full max-w-md" aria-busy="true">
        <Card.Header>
          <Skeleton width="38%" height={20} />
          <Skeleton width="72%" height={24} />
          <Skeleton width="52%" height={14} />
        </Card.Header>
        <Card.Content className="flex flex-col gap-2">
          <Skeleton width="100%" height={14} />
          <Skeleton width="88%" height={14} />
          <Skeleton width="64%" height={14} />
        </Card.Content>
        <Card.Footer>
          <Skeleton width={120} height={36} />
          <Skeleton width={96} height={36} />
        </Card.Footer>
      </Card>
    </div>
  ),
}

export const VariantesEFormas: Story = {
  render: () => (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Card variant="elevated" shape="lg">
        <Card.Header>
          <Card.Eyebrow>Elevated · lg</Card.Eyebrow>
          <Card.Title>Destaque padrão</Card.Title>
          <CardDescription>Borda e sombra suave</CardDescription>
        </Card.Header>
        <Card.Content>
          <p className="text-sm text-am-muted">Ideal para vitrines e grades de produtos.</p>
        </Card.Content>
      </Card>

      <Card variant="outlined" shape="md">
        <Card.Header>
          <Card.Eyebrow>Outlined · md</Card.Eyebrow>
          <Card.Title>Superfície limpa</Card.Title>
          <CardDescription>Sem sombra</CardDescription>
        </Card.Header>
        <Card.Content>
          <p className="text-sm text-am-muted">Ótimo para painéis e listas densas.</p>
        </Card.Content>
      </Card>

      <Card variant="filled" shape="sm">
        <Card.Header>
          <Card.Eyebrow>Filled · sm</Card.Eyebrow>
          <Card.Title>Bloco de apoio</Card.Title>
          <CardDescription>Fundo preenchido</CardDescription>
        </Card.Header>
        <Card.Content>
          <p className="text-sm text-am-muted">Agrupa conteúdo secundário sem borda.</p>
        </Card.Content>
      </Card>

      <Card variant="interactive" shape="square">
        <Card.Header>
          <Card.Eyebrow>Interactive · square</Card.Eyebrow>
          <Card.Title>Cartão clicável</Card.Title>
          <CardDescription>Canto reto com foco</CardDescription>
        </Card.Header>
        <Card.Content>
          <Link href="#detalhes" className="after:absolute after:inset-0">
            Abrir resumo completo
          </Link>
        </Card.Content>
      </Card>
    </div>
  ),
}
