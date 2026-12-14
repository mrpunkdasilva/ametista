import type { Meta, StoryObj } from '@storybook/react-vite'
import { ArrowRight, Heart, RefreshCw, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { Badge } from '../components/badge/Badge'
import { Button } from '../components/button/Button'
import { Card } from '../components/card/Card'
import { IconButton } from '../components/icon-button/IconButton'
import { Link } from '../components/link/Link'
import { PromptSuggestions } from '../components/prompt-suggestions/PromptSuggestions'
import { Animate } from './Animate'
import { Stagger } from './Stagger'
import type { MotionPresetName } from './presets'

const meta: Meta<typeof Animate> = {
  title: 'Fundação/Motion (animejs)',
  component: Animate,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Módulo dedicado de animações com `animejs`. Anima apenas propriedades de compositor (`opacity` e `transform`), limpa instâncias ao desmontar e respeita `prefers-reduced-motion: reduce`.',
      },
    },
  },
}

export default meta

type Story = StoryObj<typeof Animate>

export const Presets: Story = {
  render: function MotionPresetsStory() {
    const [cycle, setCycle] = useState(0)
    const presets: MotionPresetName[] = ['fadeIn', 'slideUp', 'slideDown', 'scaleIn', 'pop']

    return (
      <div className="flex flex-col gap-4">
        <div>
          <Button
            size="sm"
            variant="secondary"
            startIcon={<RefreshCw aria-hidden="true" className="size-4" />}
            onClick={() => setCycle((prev) => prev + 1)}
          >
            Reproduzir animações
          </Button>
        </div>
        <div key={cycle} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {presets.map((preset) => (
            <Animate key={preset} preset={preset}>
              <Card variant="outlined" shape="md">
                <Card.Header>
                  <Card.Eyebrow>Preset</Card.Eyebrow>
                  <Card.Title>{preset}</Card.Title>
                </Card.Header>
                <Card.Content>
                  <p className="text-xs text-am-muted">Compositor-only (opacity/transform)</p>
                </Card.Content>
              </Card>
            </Animate>
          ))}
        </div>
      </div>
    )
  },
}

export const StaggerEmCards: Story = {
  render: function StaggerStory() {
    const [cycle, setCycle] = useState(0)

    return (
      <div className="flex flex-col gap-4">
        <div>
          <Button
            size="sm"
            variant="secondary"
            startIcon={<RefreshCw aria-hidden="true" className="size-4" />}
            onClick={() => setCycle((prev) => prev + 1)}
          >
            Reproduzir sequência
          </Button>
        </div>
        <Stagger key={cycle} preset="slideUp" staggerMs={70} className="grid gap-4 sm:grid-cols-3">
          {['Análise de contexto', 'Fontes verificadas', 'Resumo pronto'].map((title, index) => (
            <Card key={title} variant="elevated" shape="lg">
              <Card.Header>
                <Badge tone="primary" className="w-fit">
                  <Sparkles aria-hidden="true" className="size-3.5" />
                  Etapa {index + 1}
                </Badge>
                <Card.Title>{title}</Card.Title>
              </Card.Header>
              <Card.Content>
                <p className="text-sm text-am-muted">
                  Entrada em cascata com `animejs` e `stagger`.
                </p>
              </Card.Content>
            </Card>
          ))}
        </Stagger>
      </div>
    )
  },
}

export const MicroInteracoes: Story = {
  render: () => (
    <div className="flex max-w-xl flex-col gap-5 rounded-am-lg border border-am-border bg-am-surface p-5">
      <div className="flex flex-wrap items-center gap-3">
        <Button>Pressionar botão</Button>
        <Button variant="secondary">Secundário</Button>
        <IconButton
          label="Favoritar"
          variant="tertiary"
          icon={<Heart aria-hidden="true" className="size-4" />}
        />
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <Link href="#guia" endIcon={<ArrowRight aria-hidden="true" className="size-4" />}>
          Explorar guia
        </Link>
        <Link href="https://example.com" external>
          Documentação externa
        </Link>
      </div>
      <PromptSuggestions
        items={[
          { id: '1', label: 'Resumir resultados' },
          { id: '2', label: 'Gerar tabela comparativa' },
        ]}
        onSelect={() => {}}
      />
    </div>
  ),
}
