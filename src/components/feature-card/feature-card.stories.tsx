import type { Meta, StoryObj } from '@storybook/react-vite'
import { Badge } from '../badge/badge'
import { Button } from '../button/button'
import { LayersIcon, ShieldCheckIcon, SparklesIcon, ZapIcon } from '../icon'
import { FeatureCard } from './feature-card'

const illustrationSvg = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" fill="none">
    <rect width="640" height="360" fill="#f6f4fb"/>
    <rect x="72" y="64" width="496" height="232" rx="20" fill="#ffffff" stroke="#ded8ea" stroke-width="3"/>
    <rect x="108" y="104" width="180" height="20" rx="10" fill="#6d28d9"/>
    <rect x="108" y="140" width="320" height="12" rx="6" fill="#ded8ea"/>
    <rect x="108" y="164" width="260" height="12" rx="6" fill="#ded8ea"/>
    <rect x="108" y="206" width="136" height="44" rx="10" fill="#ede9fe"/>
    <rect x="260" y="206" width="136" height="44" rx="10" fill="#ecfdf3"/>
  </svg>`,
)}`

const meta = {
  title: 'Components/Data Display/FeatureCard',
  component: FeatureCard,
  tags: ['autodocs'],
  args: {
    eyebrow: 'Performance',
    title: 'Zero-CLS Layout Primitives',
    description:
      'Predictable spacing tokens and aspect-ratio containers prevent layout shifts across every viewport.',
    href: '#feature-details',
    ctaLabel: 'Read documentation',
  },
  parameters: {
    docs: {
      description: {
        component:
          'Marketing and product feature highlight card with icon framing, optional media slot, benefit checklist, and accessible CTA link.',
      },
    },
  },
} satisfies Meta<typeof FeatureCard>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    icon: <ZapIcon className="size-5" />,
    badge: <Badge tone="primary">New</Badge>,
    highlights: ['Explicit aspect ratios on media frames', 'Compositor-only press & hover motion'],
  },
}

export const GridShowcase: Story = {
  render: () => (
    <div className="grid gap-5 md:grid-cols-3">
      <FeatureCard
        variant="elevated"
        icon={<SparklesIcon className="size-5" />}
        eyebrow="AI Native"
        title="Transparent Confidence"
        description="Translate model verification into human-readable confidence badges and grounded source links."
        href="#ai-trust"
        ctaLabel="Explore AI patterns"
      />
      <FeatureCard
        variant="highlighted"
        icon={<ShieldCheckIcon className="size-5" />}
        eyebrow="Compliance"
        badge={<Badge tone="success">WCAG 2.2 AA</Badge>}
        title="Accessible by Default"
        description="Semantic landmarks, keyboard navigation, and 24px+ touch targets validated with axe-core."
        href="#accessibility"
        ctaLabel="View audit checklist"
      />
      <FeatureCard
        variant="filled"
        icon={<LayersIcon className="size-5" />}
        eyebrow="Theming"
        title="Multi-Skin Tokens"
        description="Switch effortlessly across light, dark, and high-contrast skins using CSS custom properties."
        href="#tokens"
        ctaLabel="Inspect tokens"
      />
    </div>
  ),
}

export const HorizontalWithMedia: Story = {
  render: () => (
    <FeatureCard
      layout="horizontal"
      variant="outlined"
      className="max-w-2xl"
      eyebrow="Workflow"
      title="Automated Release Checks"
      description="Run visual regression, linting, and accessibility assertions on every pull request."
      media={
        <img
          src={illustrationSvg}
          alt="Automated release pipeline illustration"
          width={640}
          height={360}
          className="aspect-video h-full w-full object-cover"
        />
      }
      action={<Button size="sm">Enable checks</Button>}
    />
  ),
}
