import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../button/button'
import { AmetistaMarkIcon, KeyIcon } from '../icon'
import { Input } from '../input/input'
import { AuthCard } from './auth-card'

const meta = {
  title: 'Components/Layout/AuthCard',
  component: AuthCard,
  tags: ['autodocs'],
  args: {
    title: 'Welcome back',
    description: 'Sign in using your email or passkey. Paste is always supported.',
    securityNote: 'Encrypted session · No cognitive puzzles required',
  },
  parameters: {
    docs: {
      description: {
        component:
          'Structured authentication card container aligned with WCAG 2.2 AA Accessible Authentication (3.3.8), supporting credential forms, passwordless alternatives, inline status alerts, and compound composition.',
      },
    },
  },
} satisfies Meta<typeof AuthCard>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    brand: (
      <div className="inline-flex items-center gap-2 text-am-primary">
        <AmetistaMarkIcon aria-hidden="true" className="size-6" />
        <span className="text-sm font-bold tracking-tight text-am-foreground">Ametista</span>
      </div>
    ),
    providers: (
      <Button
        variant="secondary"
        fullWidth
        startIcon={<KeyIcon aria-hidden="true" className="size-4" />}
      >
        Sign in with Passkey
      </Button>
    ),
    footer: (
      <p>
        New here?{' '}
        <a href="#signup" className="font-semibold text-am-primary underline underline-offset-4">
          Create an account
        </a>
      </p>
    ),
    children: (
      <form onSubmit={(event) => event.preventDefault()} className="flex flex-col gap-4">
        <Input
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="you@opala.dev"
          required
        />
        <Input
          label="Password"
          type="password"
          autoComplete="current-password"
          placeholder="Enter your password"
          required
        />
        <Button type="submit" fullWidth>
          Sign in
        </Button>
      </form>
    ),
  },
}

export const WithErrorAlert: Story = {
  args: {
    ...Default.args,
    alert: {
      tone: 'danger',
      message: 'We could not verify those credentials. Try again or use a passkey.',
    },
  },
}
