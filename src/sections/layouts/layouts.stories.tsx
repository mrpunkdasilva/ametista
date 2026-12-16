import type { Meta, StoryObj } from '@storybook/react-vite'
import { Footer } from '../footers/footer'
import { Header } from '../headers/header'
import { Logo } from '../logos/logo'
import { TopNavigation } from '../navigation/top-navigation'
import { BentoGrid } from './bento-grid'
import { PageShell } from './page-shell'
import { Section } from './section'
import { SplitLayout } from './split-layout'

const meta: Meta<typeof PageShell> = {
  title: 'Sections/Layouts/PageShell',
  component: PageShell,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Complete page structures: `PageShell`, `SplitLayout`, `BentoGrid`, and `Section`.',
      },
    },
  },
}

export default meta

type Story = StoryObj<typeof PageShell>

export const ApplicationShell: Story = {
  render: () => (
    <PageShell
      header={
        <Header
          brand={<Logo name="Ametista" />}
          navigation={
            <TopNavigation
              items={[
                { id: 'home', label: 'Overview', href: '#overview', active: true },
                { id: 'analytics', label: 'Metrics', href: '#metrics' },
              ]}
            />
          }
        />
      }
      sidebar={
        <div className="rounded-am-md border border-am-border bg-am-surface p-4 text-sm text-am-muted">
          Navigation sidebar
        </div>
      }
      aside={
        <div className="rounded-am-md border border-am-border bg-am-surface-muted p-4 text-sm text-am-muted">
          Complementary panel
        </div>
      }
      footer={<Footer layout="minimal" copyright="© 2026 Opala Consultoria" />}
    >
      <div className="rounded-am-md border border-am-border bg-am-surface p-6">
        <h1 className="text-xl font-bold">Main content</h1>
        <p className="mt-2 text-sm text-am-muted">
          Responsive structure with header, sidebar, auxiliary panel, and footer.
        </p>
      </div>
    </PageShell>
  ),
}

export const BentoShowcase: Story = {
  render: () => (
    <Section
      eyebrow="Architecture"
      title="Bento Grid Layout"
      description="Organize features and metrics into modular blocks of varied sizes."
      surface="muted"
    >
      <BentoGrid columns={3}>
        <BentoGrid.Item colSpan={2}>
          <h3 className="text-lg font-semibold">Primary block (2 columns)</h3>
          <p className="mt-2 text-sm text-am-muted">
            Ideal for visual highlights, charts, or interactive previews.
          </p>
        </BentoGrid.Item>
        <BentoGrid.Item>
          <h3 className="text-lg font-semibold">Accessibility</h3>
          <p className="mt-2 text-sm text-am-muted">Tested with axe-core for WCAG 2.2 AA.</p>
        </BentoGrid.Item>
        <BentoGrid.Item>
          <h3 className="text-lg font-semibold">Tokens</h3>
          <p className="mt-2 text-sm text-am-muted">Semantic colors, radii, and shadows.</p>
        </BentoGrid.Item>
        <BentoGrid.Item colSpan={2}>
          <h3 className="text-lg font-semibold">Fluid responsiveness</h3>
          <p className="mt-2 text-sm text-am-muted">
            Automatically adapts from mobile devices to wide screens.
          </p>
        </BentoGrid.Item>
      </BentoGrid>
    </Section>
  ),
}

export const AsymmetricSplit: Story = {
  render: () => (
    <Section title="60/40 Split Layout" align="center">
      <SplitLayout
        ratio="60-40"
        primary={
          <div className="rounded-am-lg border border-am-border bg-am-surface-muted p-8">
            <h3 className="text-lg font-semibold">Primary column (60%)</h3>
            <p className="mt-2 text-sm text-am-muted">
              Expanded space for narrative, forms, or tables.
            </p>
          </div>
        }
        secondary={
          <div className="rounded-am-lg border border-am-border bg-am-surface p-8 shadow-am-sm">
            <h3 className="text-lg font-semibold">Secondary column (40%)</h3>
            <p className="mt-2 text-sm text-am-muted">Summary, card, or supporting media.</p>
          </div>
        }
      />
    </Section>
  ),
}
