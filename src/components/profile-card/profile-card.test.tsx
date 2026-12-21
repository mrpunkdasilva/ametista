import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { ProfileCard } from './profile-card'

describe('ProfileCard', () => {
  it('renders user profile card semantically and passes axe-core', async () => {
    const { container } = render(
      <ProfileCard
        name="Ana Beatriz Silva"
        subtitle="Principal Product Designer"
        location="São Paulo, BR"
        status="online"
        verified
        bio="Designs accessible financial workflows and design system primitives."
        highlights={['Design Systems', 'WCAG 2.2 AA', 'Prototyping']}
        metrics={[
          { label: 'Projects', value: 24 },
          { label: 'Reviews', value: 142 },
        ]}
        actions={
          <button
            type="button"
            className="min-h-9 rounded-am-md bg-am-primary px-3 py-1.5 text-xs font-semibold text-am-primary-fg"
          >
            Message
          </button>
        }
      />,
    )

    const article = screen.getByRole('article', { name: 'Ana Beatriz Silva' })
    expect(article).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 3, name: 'Ana Beatriz Silva' })).toBeInTheDocument()
    expect(screen.getByText('Principal Product Designer')).toBeInTheDocument()
    expect(screen.getByText('Online')).toBeInTheDocument()
    expect(screen.getByText('Verified profile')).toBeInTheDocument()
    expect(screen.getByRole('list', { name: 'Highlights' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Message' })).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('renders AI agent profile with human-friendly capabilities and custom heading level', async () => {
    const { container } = render(
      <ProfileCard
        kind="agent"
        headingLevel="h2"
        name="Ametista Support Agent"
        subtitle="Billing & Onboarding Specialist"
        status="online"
        statusLabel="Available"
        highlights={['Invoice lookup', 'Plan changes', 'Refund policy']}
        variant="outlined"
        orientation="horizontal"
      />,
    )

    expect(
      screen.getByRole('heading', { level: 2, name: 'Ametista Support Agent' }),
    ).toBeInTheDocument()
    expect(screen.getByText('AI Agent')).toBeInTheDocument()
    expect(screen.getByText('Available')).toBeInTheDocument()
    expect(screen.getByRole('list', { name: 'Agent capabilities' })).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('renders photo avatar with explicit zero-CLS dimensions', () => {
    render(
      <ProfileCard
        name="Carlos Mendes"
        avatarSrc="/avatar-carlos.jpg"
        avatarAlt="Portrait of Carlos Mendes"
      />,
    )

    const img = screen.getByRole('img', { name: 'Portrait of Carlos Mendes' })
    expect(img).toHaveAttribute('width', '56')
    expect(img).toHaveAttribute('height', '56')
    expect(img).toHaveAttribute('decoding', 'async')
  })
})
