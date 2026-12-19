import type { Meta, StoryObj } from '@storybook/react-vite'
import { ArrowRight, Search, Sparkles } from 'lucide-react'
import { Button } from '../../components/button/button'
import { Input } from '../../components/input/input'
import { Hero } from './hero'

const meta: Meta<typeof Hero> = {
  title: 'Sections/Structure/Hero',
  component: Hero,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Featured hero section (`Hero`) supporting `centered`, `split`, `split-reverse`, and `asymmetric` layouts, plus announcement, stats, and media.',
      },
    },
  },
}

export default meta

type Story = StoryObj<typeof Hero>

export const Centered: Story = {
  render: () => (
    <Hero layout="centered" surface="muted">
      <Hero.Content layout="centered">
        <Hero.Eyebrow>
          <Sparkles aria-hidden="true" className="size-3.5" />
          Ametista Design System
        </Hero.Eyebrow>
        <Hero.Title>Accessible interfaces with rhythm and consistency</Hero.Title>
        <Hero.Description>
          Build digital products with WCAG 2.2 AA tested components, semantic tokens, and native
          multi-theme support.
        </Hero.Description>
        <Hero.Actions>
          <Button variant="primary" size="lg">
            Get started
            <ArrowRight aria-hidden="true" className="size-4" />
          </Button>
          <Button variant="secondary" size="lg">
            View components
          </Button>
        </Hero.Actions>
      </Hero.Content>
    </Hero>
  ),
}

export const Split: Story = {
  render: () => (
    <Hero layout="split">
      <Hero.Content layout="split">
        <Hero.Eyebrow>New version</Hero.Eyebrow>
        <Hero.Title>Production-ready navigation and layouts</Hero.Title>
        <Hero.Description>
          Combine Header, TopNavigation, HamburgerMenu, AvatarMenu, and Footer to assemble complete
          applications in minutes.
        </Hero.Description>
        <Hero.Actions>
          <Button variant="primary" size="lg">
            Explore library
          </Button>
          <Button variant="tertiary" size="lg">
            Read documentation
          </Button>
        </Hero.Actions>
      </Hero.Content>
      <Hero.Media layout="split">
        <div className="flex aspect-video items-center justify-center bg-am-surface-muted p-8 text-sm text-am-muted">
          Product visual preview
        </div>
      </Hero.Media>
    </Hero>
  ),
}

export const SplitReverse: Story = {
  render: () => (
    <Hero layout="split-reverse" surface="muted">
      <Hero.Content layout="split-reverse">
        <Hero.Eyebrow>Continuous flow</Hero.Eyebrow>
        <Hero.Title>Media on the left and narrative on the right</Hero.Title>
        <Hero.Description>
          Ideal for highlighting interactive demos or screenshots before the primary call to action.
        </Hero.Description>
        <Hero.Actions>
          <Button variant="primary" size="lg">
            View demo
          </Button>
        </Hero.Actions>
      </Hero.Content>
      <Hero.Media layout="split-reverse">
        <div className="flex aspect-video items-center justify-center bg-am-surface p-8 text-sm text-am-muted">
          Left-side preview on desktop
        </div>
      </Hero.Media>
    </Hero>
  ),
}

export const GradientWithStats: Story = {
  render: () => (
    <Hero layout="centered" surface="gradient" spacing="spacious">
      <Hero.Content layout="centered">
        <Hero.Announcement href="#news" badge="v0.2">
          New layout and logo sections available
        </Hero.Announcement>
        <Hero.Title>Scale your product on a solid foundation</Hero.Title>
        <Hero.Description>
          Audited components, predictable tokens, and living documentation for engineering and
          design teams.
        </Hero.Description>
        <Hero.Actions>
          <Button variant="primary" size="lg">
            Install package
          </Button>
        </Hero.Actions>
        <Hero.Stats
          items={[
            { label: 'Components', value: '35+' },
            { label: 'Compliance', value: 'WCAG AA' },
            { label: 'Native themes', value: '3 skins' },
          ]}
        />
      </Hero.Content>
    </Hero>
  ),
}

export const AsymmetricWithSearch: Story = {
  render: () => (
    <Hero layout="asymmetric">
      <Hero.Content layout="asymmetric">
        <Hero.Eyebrow>Help center</Hero.Eyebrow>
        <Hero.Title>How can we help you today?</Hero.Title>
        <Hero.Description>
          Search installation guides, color tokens, or composition examples.
        </Hero.Description>
        <div className="mt-2 flex w-full max-w-md items-center gap-2">
          <Input
            label="Search documentation"
            hideLabel
            placeholder="Search components or guides..."
            prefix={<Search aria-hidden="true" className="size-4" />}
          />
          <Button variant="primary">Search</Button>
        </div>
      </Hero.Content>
      <Hero.Media layout="asymmetric">
        <div className="flex aspect-[4/3] items-center justify-center bg-am-surface-muted p-6 text-sm text-am-muted">
          Featured illustration or card
        </div>
      </Hero.Media>
    </Hero>
  ),
}

export const WithChecklist: Story = {
  render: () => (
    <Hero layout="split" surface="muted">
      <Hero.Content layout="split">
        <Hero.Eyebrow>For product teams</Hero.Eyebrow>
        <Hero.Title>Fast delivery without compromising quality</Hero.Title>
        <Hero.Description>
          Everything your team needs to launch accessible and consistent interfaces.
        </Hero.Description>
        <Hero.Checklist
          items={[
            'Tokens ready for multiple themes',
            'Validated WCAG 2.2 AA compliance',
            'Responsive components typed in TypeScript',
          ]}
        />
        <Hero.Actions>
          <Button variant="primary" size="lg">
            Start for free
          </Button>
        </Hero.Actions>
      </Hero.Content>
      <Hero.Media layout="split">
        <div className="flex aspect-video items-center justify-center bg-am-surface p-8 text-sm text-am-muted">
          Product dashboard
        </div>
      </Hero.Media>
    </Hero>
  ),
}

export const DarkBanner: Story = {
  render: () => (
    <Hero layout="centered" surface="dark" spacing="spacious">
      <Hero.Content layout="centered">
        <Hero.Eyebrow className="text-am-secondary">Enterprise Edition</Hero.Eyebrow>
        <Hero.Title>Full control over visual identity</Hero.Title>
        <Hero.Description>
          Customize skins, densities, and animations with full high-contrast support.
        </Hero.Description>
        <Hero.Actions>
          <Button variant="secondary" size="lg">
            Talk to the team
          </Button>
        </Hero.Actions>
      </Hero.Content>
    </Hero>
  ),
}

export const EditorialMinimal: Story = {
  render: () => (
    <Hero layout="centered" spacing="compact">
      <Hero.Content layout="centered">
        <Hero.Eyebrow>Engineering Blog</Hero.Eyebrow>
        <Hero.Title>Building resilient interfaces</Hero.Title>
        <Hero.Description>
          Practical articles on design system architecture, accessibility, and web performance.
        </Hero.Description>
      </Hero.Content>
    </Hero>
  ),
}

export const BackgroundImageWithShadow: Story = {
  render: () => (
    <Hero
      layout="split"
      spacing="spacious"
      backgroundImage="https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1400&q=80"
      backgroundOverlay="gradient"
    >
      <Hero.Content layout="split">
        <Hero.Eyebrow className="text-white/80">Next-gen Platform</Hero.Eyebrow>
        <Hero.Title className="text-white">Built for high-contrast hero banners</Hero.Title>
        <Hero.Description className="text-white/85">
          Combine a full-bleed background image with an accessible shadow overlay so headlines stay
          crisp.
        </Hero.Description>
        <Hero.Actions>
          <Button variant="primary" size="lg">
            Get started
          </Button>
          <Button
            variant="secondary"
            size="lg"
            className="border-white/40 bg-transparent text-white hover:bg-white/10"
          >
            Learn more
          </Button>
        </Hero.Actions>
      </Hero.Content>
    </Hero>
  ),
}
