import type { Meta, StoryObj } from '@storybook/react-vite'
import { Layers, ShieldCheck, Zap } from 'lucide-react'
import { Button } from '../../components/button/button'
import { ComparisonTable } from './comparison-table'
import { CookieConsentBanner } from './cookie-consent-banner'
import { CTABanner } from './cta-banner'
import { FAQSection } from './faq-section'
import { FeatureGrid } from './feature-grid'
import { NewsletterBanner } from './newsletter-banner'
import { PricingSection } from './pricing-section'
import { StatsSection } from './stats-section'

const meta: Meta<typeof PricingSection> = {
  title: 'Sections/Marketing/Conversion',
  component: PricingSection,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Collection of sections for marketing and e-commerce pages: `PricingSection`, `FeatureGrid`, `CTABanner`, `FAQSection`, `ComparisonTable`, `NewsletterBanner`, `StatsSection`, and `CookieConsentBanner`.',
      },
    },
  },
}

export default meta

type Story = StoryObj<typeof PricingSection>

export const PricingPlans: Story = {
  render: () => (
    <PricingSection
      title="Transparent plans for every stage"
      description="Start for free and scale as your team grows."
      plans={[
        {
          id: 'starter',
          name: 'Starter',
          description: 'For personal projects and prototypes.',
          monthlyPrice: '$0',
          yearlyPrice: '$0',
          features: ['Up to 3 projects', 'Essential components', 'Community support'],
          ctaLabel: 'Start free',
        },
        {
          id: 'pro',
          name: 'Pro',
          description: 'For growing product teams.',
          monthlyPrice: '$19',
          yearlyPrice: '$190',
          highlighted: true,
          features: [
            'Unlimited projects',
            'All blocks and sections',
            'Custom themes',
            'Priority support',
          ],
          ctaLabel: 'Subscribe to Pro',
        },
        {
          id: 'enterprise',
          name: 'Enterprise',
          description: 'Dedicated governance and SLA.',
          monthlyPrice: '$79',
          yearlyPrice: '$790',
          features: [
            'SSO and audit logs',
            'Multi-brand tokens',
            'Team onboarding & training',
          ],
          ctaLabel: 'Contact sales',
        },
      ]}
    />
  ),
}

export const FeatureHighlights: Story = {
  render: () => (
    <FeatureGrid
      eyebrow="Capabilities"
      title="Everything your interface needs"
      description="Components designed for visual consistency and delivery speed."
      columns={3}
      items={[
        {
          id: 'speed',
          title: 'Fast delivery',
          description: 'Assemble complete flows without repeating basic structure or styling.',
          icon: <Zap aria-hidden="true" className="size-5" />,
        },
        {
          id: 'a11y',
          title: 'Native accessibility',
          description: 'Tested with screen readers, keyboard navigation, and AA contrast.',
          icon: <ShieldCheck aria-hidden="true" className="size-5" />,
        },
        {
          id: 'tokens',
          title: 'Layered architecture',
          description: 'Decoupled semantic tokens to support multiple themes.',
          icon: <Layers aria-hidden="true" className="size-5" />,
        },
      ]}
    />
  ),
}

export const CallToAction: Story = {
  render: () => (
    <div className="flex flex-col gap-4 py-6">
      <CTABanner
        title="Ready to accelerate your next product?"
        description="Install the package and start composing pages with guaranteed accessibility."
        variant="primary"
        align="split"
        primaryAction={<Button variant="secondary">Get started</Button>}
        secondaryAction={
          <Button variant="tertiary" className="border-white/30 text-white hover:bg-white/10">
            View documentation
          </Button>
        }
      />
      <CTABanner
        title="Need dedicated support?"
        description="Talk to our architecture team."
        variant="muted"
        align="center"
        primaryAction={<Button variant="primary">Schedule a call</Button>}
      />
    </div>
  ),
}

export const FrequentlyAskedQuestions: Story = {
  render: () => (
    <FAQSection
      title="Frequently asked questions"
      description="Get answers about licensing, theming, and integration."
      searchable
      items={[
        {
          value: 'theme',
          title: 'How does theme customization work?',
          content: 'All components use CSS semantic tokens that can be overridden per theme.',
        },
        {
          value: 'a11y',
          title: 'Do components follow WCAG 2.2 AA?',
          content: 'Yes. All patterns go through automated accessibility audits and keyboard testing.',
        },
        {
          value: 'react',
          title: 'Which React version is supported?',
          content: 'The package is compatible with React 19 and strict TypeScript.',
        },
      ]}
    />
  ),
}

export const ComparisonMatrix: Story = {
  render: () => (
    <ComparisonTable
      title="Plan comparison"
      plans={[
        { id: 'starter', name: 'Starter' },
        { id: 'pro', name: 'Pro', highlighted: true },
        { id: 'enterprise', name: 'Enterprise' },
      ]}
      rows={[
        { feature: 'Active projects', values: ['Up to 3', 'Unlimited', 'Unlimited'] },
        { feature: 'Custom themes', values: [false, true, true] },
        { feature: 'Accessibility audit', values: [true, true, true] },
        { feature: 'Dedicated SLA', values: [false, false, true] },
      ]}
    />
  ),
}

export const Newsletter: Story = {
  render: () => (
    <NewsletterBanner
      title="Get Ametista updates"
      description="Monthly updates on new components and accessibility guides."
      consentLabel="I agree to receive email communications."
    />
  ),
}

export const Statistics: Story = {
  render: () => (
    <StatsSection
      title="Production numbers"
      items={[
        { value: '45+', label: 'Components', description: 'Ready for immediate use' },
        { value: '100%', label: 'WCAG 2.2 AA', description: 'Verified with axe-core' },
        { value: '4', label: 'Native themes', description: 'Light, dark, and variants' },
        { value: '0', label: 'Heavy dependencies', description: 'Lean and fast bundle' },
      ]}
    />
  ),
}

export const CookieConsent: Story = {
  render: () => (
    <div className="mx-auto max-w-5xl p-6">
      <CookieConsentBanner description="We use essential cookies for site functionality and optional cookies for analytics and personalization." />
    </div>
  ),
}
