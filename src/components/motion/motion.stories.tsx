import type { Meta, StoryObj } from '@storybook/react-vite'
import { ArrowRightIcon, HeartIcon, RefreshCwIcon, SparklesIcon } from '../icon'
import { useState } from 'react'
import { Badge } from '../badge/badge'
import { Button } from '../button/button'
import { Card } from '../card/card'
import { IconButton } from '../icon-button/icon-button'
import { Link } from '../link/link'
import { PromptSuggestions } from '../prompt-suggestions/prompt-suggestions'
import { Animate } from './animate'
import { Stagger } from './stagger'
import type { MotionPresetName } from './presets'

const meta: Meta<typeof Animate> = {
  title: 'Foundation/Motion',
  component: Animate,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Dedicated animation module powered by `animejs`. Animates only compositor properties (`opacity` and `transform`), cleans up instances on unmount, and respects `prefers-reduced-motion: reduce`.',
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
            startIcon={<RefreshCwIcon aria-hidden="true" className="size-4" />}
            onClick={() => setCycle((prev) => prev + 1)}
          >
            Replay animations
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

export const StaggeredCards: Story = {
  render: function StaggerStory() {
    const [cycle, setCycle] = useState(0)

    return (
      <div className="flex flex-col gap-4">
        <div>
          <Button
            size="sm"
            variant="secondary"
            startIcon={<RefreshCwIcon aria-hidden="true" className="size-4" />}
            onClick={() => setCycle((prev) => prev + 1)}
          >
            Replay sequence
          </Button>
        </div>
        <Stagger key={cycle} preset="slideUp" staggerMs={70} className="grid gap-4 sm:grid-cols-3">
          {['Context analysis', 'Verified sources', 'Summary ready'].map((title, index) => (
            <Card key={title} variant="elevated" shape="lg">
              <Card.Header>
                <Badge tone="primary" className="w-fit">
                  <SparklesIcon aria-hidden="true" className="size-3.5" />
                  Step {index + 1}
                </Badge>
                <Card.Title>{title}</Card.Title>
              </Card.Header>
              <Card.Content>
                <p className="text-sm text-am-muted">
                  Staggered entrance with `animejs` and `stagger`.
                </p>
              </Card.Content>
            </Card>
          ))}
        </Stagger>
      </div>
    )
  },
}

export const MicroInteractions: Story = {
  render: () => (
    <div className="flex max-w-xl flex-col gap-5 rounded-am-lg border border-am-border bg-am-surface p-5">
      <div className="flex flex-wrap items-center gap-3">
        <Button>Press button</Button>
        <Button variant="secondary">Secondary</Button>
        <IconButton
          label="Favorite"
          variant="tertiary"
          icon={<HeartIcon aria-hidden="true" className="size-4" />}
        />
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <Link href="#guide" endIcon={<ArrowRightIcon aria-hidden="true" className="size-4" />}>
          Explore guide
        </Link>
        <Link href="https://example.com" external>
          External documentation
        </Link>
      </div>
      <PromptSuggestions
        items={[
          { id: '1', label: 'Summarize results' },
          { id: '2', label: 'Generate comparison table' },
        ]}
        onSelect={() => {}}
      />
    </div>
  ),
}
