import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { Badge } from '../badge/badge'
import { Button } from '../button/button'
import { SparklesIcon } from '../icon'
import { FeatureCard } from './feature-card'

describe('FeatureCard', () => {
  it('renders semantic heading, description, highlights, and passes axe-core checks', async () => {
    const { container } = render(
      <FeatureCard
        eyebrow="Automation"
        badge={<Badge tone="primary">New</Badge>}
        icon={<SparklesIcon className="size-5" />}
        title="Smart Workflow Routing"
        titleAs="h2"
        description="Route incoming requests automatically based on team capacity."
        highlights={['Sub-second dispatch', 'Deterministic fallback rules']}
        href="/features/routing"
        ctaLabel="Explore routing"
      />,
    )

    expect(
      screen.getByRole('heading', { level: 2, name: 'Smart Workflow Routing' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Automation')).toBeInTheDocument()
    expect(screen.getByText('New')).toBeInTheDocument()
    expect(screen.getByText('Sub-second dispatch')).toBeInTheDocument()

    const link = screen.getByRole('link', { name: 'Explore routing' })
    expect(link).toHaveAttribute('href', '/features/routing')

    await expectNoA11yViolations(container)
  })

  it('supports external links with safe rel attributes and custom actions', async () => {
    const { container } = render(
      <FeatureCard
        variant="highlighted"
        layout="horizontal"
        title="Enterprise Compliance"
        description="Built-in audit trails and role-based access controls."
        href="https://example.com/security"
        ctaLabel="Read security brief"
        external
        action={<Button size="sm">Request demo</Button>}
      />,
    )

    const link = screen.getByRole('link', { name: 'Read security brief' })
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noreferrer noopener')
    expect(screen.getByRole('button', { name: 'Request demo' })).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })
})
