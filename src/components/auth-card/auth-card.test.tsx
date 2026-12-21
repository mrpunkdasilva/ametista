import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { Button } from '../button/button'
import { Input } from '../input/input'
import { AuthCard } from './auth-card'

describe('AuthCard', () => {
  it('renders prop-driven structure with accessible region labelling and passes axe-core', async () => {
    const { container } = render(
      <AuthCard
        title="Sign in to your account"
        description="Enter your email or use a passkey to continue."
        securityNote="Protected with end-to-end TLS encryption."
        providers={
          <Button variant="secondary" fullWidth>
            Continue with Passkey
          </Button>
        }
        footer={
          <a href="#register" className="font-semibold text-am-primary underline">
            Create a new account
          </a>
        }
      >
        <form className="flex flex-col gap-4">
          <Input label="Email address" type="email" autoComplete="email" required />
          <Button type="submit" fullWidth>
            Sign in
          </Button>
        </form>
      </AuthCard>,
    )

    const region = screen.getByRole('region', { name: 'Sign in to your account' })
    expect(region).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Sign in to your account' })).toBeVisible()
    expect(screen.getByRole('separator', { name: 'or continue with' })).toBeInTheDocument()
    expect(screen.getByText('Protected with end-to-end TLS encryption.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Create a new account' })).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('announces danger alerts with role="alert" and status alerts with role="status"', async () => {
    const { container, rerender } = render(
      <AuthCard title="Sign in" alert={{ tone: 'danger', message: 'Invalid email or password.' }}>
        <Input label="Email" type="email" />
      </AuthCard>,
    )

    expect(screen.getByRole('alert')).toHaveTextContent('Invalid email or password.')
    await expectNoA11yViolations(container)

    rerender(
      <AuthCard
        title="Check your inbox"
        alert={{ tone: 'success', message: 'Magic link sent to your email.' }}
      >
        <p className="text-sm text-am-muted">You may close this tab once verified.</p>
      </AuthCard>,
    )

    expect(screen.getByRole('status')).toHaveTextContent('Magic link sent to your email.')
  })

  it('supports compound composition with AuthCard subcomponents', async () => {
    const { container } = render(
      <AuthCard variant="outlined" size="lg" aria-labelledby="custom-auth-title">
        <AuthCard.Header>
          <AuthCard.Title as="h2" id="custom-auth-title">
            Workspace Verification
          </AuthCard.Title>
          <AuthCard.Description>Confirm your organization domain.</AuthCard.Description>
        </AuthCard.Header>
        <AuthCard.Content>
          <Input label="Domain" placeholder="opala.dev" />
          <Button>Continue</Button>
        </AuthCard.Content>
        <AuthCard.Divider label="or" />
        <AuthCard.Footer>
          <span>Need help? Contact support.</span>
        </AuthCard.Footer>
      </AuthCard>,
    )

    expect(screen.getByRole('region', { name: 'Workspace Verification' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Workspace Verification' })).toBeVisible()

    await expectNoA11yViolations(container)
  })
})
