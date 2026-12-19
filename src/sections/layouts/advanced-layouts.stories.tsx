import type { Meta, StoryObj } from '@storybook/react-vite'
import { Bell, BookOpen, FileText, Home, Layers, Lock, Settings, Shield, User } from 'lucide-react'
import { useState } from 'react'
import { Alert } from '../../components/alert/alert'
import { Avatar } from '../../components/avatar/avatar'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Checkbox } from '../../components/checkbox/checkbox'
import { Input } from '../../components/input/input'
import { OtpInput } from '../../components/otp-input/otp-input'
import { Logo } from '../logos/logo'
import { Breadcrumb } from '../navigation/breadcrumb'
import { AuthLayout } from './auth-layout'
import { DocsLayout } from './docs-layout'
import { KanbanBoardLayout, type KanbanColumn } from './kanban-board-layout'
import { ProfileLayout } from './profile-layout'
import { SettingsLayout } from './settings-layout'
import { SidebarLayout } from './sidebar-layout'
import { WizardLayout } from './wizard-layout'

const meta: Meta<typeof SidebarLayout> = {
  title: 'Sections/Layouts/Advanced Layouts',
  component: SidebarLayout,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Advanced application layouts: `SidebarLayout`, `AuthLayout`, `SettingsLayout`, `WizardLayout`, `KanbanBoardLayout`, `ProfileLayout`, and `DocsLayout`.',
      },
    },
  },
}

export default meta

type Story = StoryObj<typeof SidebarLayout>

export const Sidebar: Story = {
  name: 'SidebarLayout',
  render: () => (
    <SidebarLayout
      brand={<Logo name="Ametista" />}
      header={
        <div className="flex items-center gap-2">
          <Badge tone="primary">Production</Badge>
          <Avatar alt="Marina Silva" initials="MS" size="sm" />
        </div>
      }
      footer={<p className="text-xs text-am-muted">v1.0.0 — Opala Consultoria</p>}
      items={[
        {
          id: 'home',
          label: 'Overview',
          icon: <Home className="size-4" />,
          href: '#overview',
          active: true,
        },
        {
          id: 'projects',
          label: 'Projects',
          icon: <Layers className="size-4" />,
          href: '#projects',
          badge: <Badge tone="neutral">12</Badge>,
        },
        {
          id: 'docs',
          label: 'Documentation',
          icon: <BookOpen className="size-4" />,
          href: '#docs',
        },
        {
          id: 'settings',
          label: 'Settings',
          icon: <Settings className="size-4" />,
          href: '#settings',
        },
      ]}
    >
      <div className="rounded-am-lg border border-am-border bg-am-surface p-6">
        <h1 className="text-xl font-bold">Main dashboard</h1>
        <p className="mt-2 text-sm text-am-muted">
          Collapse the sidebar on desktop or use the menu button on mobile to open the Drawer.
        </p>
      </div>
    </SidebarLayout>
  ),
}

export const AuthSignIn: Story = {
  name: 'AuthLayout (Sign In)',
  render: () => (
    <AuthLayout
      variant="centered"
      brand={<Logo name="Ametista" />}
      title="Sign in to your account"
      description="Enter your corporate credentials to continue."
      footer={<span>Need help? Contact technical support.</span>}
    >
      <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
        <Input label="Email" type="email" placeholder="you@company.com" />
        <Input label="Password" type="password" placeholder="Enter your password" />
        <div className="flex items-center justify-between text-xs">
          <Checkbox label="Remember me" />
          <a href="#reset" className="font-medium text-am-primary hover:underline">
            Forgot password?
          </a>
        </div>
        <Button type="submit" fullWidth>
          Sign in
        </Button>
      </form>
    </AuthLayout>
  ),
}

export const AuthSignUp: Story = {
  name: 'AuthLayout (Sign Up)',
  render: () => (
    <AuthLayout
      variant="split"
      brand={<Logo name="Ametista" />}
      title="Create account"
      description="Start building accessible interfaces with semantic tokens."
      aside={
        <blockquote className="space-y-4">
          <p className="text-lg font-medium text-am-foreground">
            “Adopting Ametista reduced our delivery time for complex screens while maintaining
            full WCAG 2.2 AA compliance.”
          </p>
          <footer className="text-sm text-am-muted">
            Mariana Costa — Engineering Lead, Opala Consultoria
          </footer>
        </blockquote>
      }
    >
      <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
        <Input label="Full name" placeholder="Your name" />
        <Input label="Work email" type="email" placeholder="you@company.com" />
        <Input label="Password" type="password" placeholder="Create a strong password" />
        <Checkbox label="I agree to the Terms of Service and Privacy Policy" />
        <Button type="submit" fullWidth>
          Create account
        </Button>
      </form>
    </AuthLayout>
  ),
}

export const AuthResetPassword: Story = {
  name: 'AuthLayout (Reset Password)',
  render: () => (
    <AuthLayout
      variant="centered"
      brand={<Logo name="Ametista" />}
      title="Reset your password"
      description="Enter the 6-digit code sent to your email and choose a new password."
      footer={<a href="#signin" className="text-am-primary hover:underline">Back to sign in</a>}
    >
      <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
        <OtpInput label="Verification code" length={6} />
        <Input label="New password" type="password" placeholder="At least 8 characters" />
        <Button type="submit" fullWidth>
          Update password
        </Button>
      </form>
    </AuthLayout>
  ),
}

export const AuthSignOut: Story = {
  name: 'AuthLayout (Sign Out)',
  render: () => (
    <AuthLayout
      variant="centered"
      brand={<Logo name="Ametista" />}
      title="Sign out of your session"
      description="You will need to sign in again to access your workspace."
    >
      <div className="flex flex-col gap-3">
        <Button variant="primary" fullWidth>
          Sign out now
        </Button>
        <Button variant="secondary" fullWidth>
          Stay signed in
        </Button>
      </div>
    </AuthLayout>
  ),
}

export const AuthDeleteAccount: Story = {
  name: 'AuthLayout (Delete Account)',
  render: () => (
    <AuthLayout
      variant="centered"
      brand={<Logo name="Ametista" />}
      title="Delete account"
      description="This action permanently removes your profile, workspaces, and billing history."
    >
      <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
        <Alert tone="danger" title="Irreversible action">
          All personal data and active API tokens will be permanently erased.
        </Alert>
        <Input label="Type DELETE to confirm" placeholder="DELETE" />
        <div className="flex flex-col gap-2">
          <Button type="submit" variant="danger" fullWidth>
            Permanently delete account
          </Button>
          <Button type="button" variant="tertiary" fullWidth>
            Cancel
          </Button>
        </div>
      </form>
    </AuthLayout>
  ),
}

function SettingsDemo() {
  const [active, setActive] = useState('profile')
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>(undefined)

  return (
    <SettingsLayout
      title="Account settings"
      description="Manage profile, photo, security, and notification preferences."
      activeSection={active}
      onSelectSection={setActive}
      avatar={{
        name: 'Marina Silva',
        initials: 'MS',
        src: avatarUrl,
        onFileSelect: (_file, previewUrl) => {
          if (previewUrl) setAvatarUrl(previewUrl)
        },
        onRemove: () => setAvatarUrl(undefined),
      }}
      sections={[
        { id: 'profile', label: 'Public profile', icon: <User className="size-4" /> },
        { id: 'security', label: 'Security', icon: <Lock className="size-4" /> },
        { id: 'notifications', label: 'Notifications', icon: <Bell className="size-4" /> },
        { id: 'audit', label: 'Audit log', icon: <Shield className="size-4" /> },
      ]}
      saveBar={
        <>
          <span className="text-sm text-am-muted">Unsaved changes in the {active} section.</span>
          <div className="flex gap-2">
            <Button variant="tertiary" size="sm">
              Discard
            </Button>
            <Button variant="primary" size="sm">
              Save changes
            </Button>
          </div>
        </>
      }
    >
      <div className="space-y-4">
        <h2 className="text-lg font-semibold capitalize">{active}</h2>
        <Input label="Display name" defaultValue="Marina Silva" />
        <Input label="Role" defaultValue="Software Engineer" />
      </div>
    </SettingsLayout>
  )
}

export const SettingsStory: Story = {
  name: 'SettingsLayout',
  render: () => <SettingsDemo />,
}

function WizardDemo() {
  const [step, setStep] = useState(0)
  const steps = [
    { id: 'details', title: 'Basic details', description: 'Project identification' },
    { id: 'team', title: 'Team', description: 'Member invitations' },
    { id: 'review', title: 'Review', description: 'Final confirmation' },
  ]

  return (
    <WizardLayout
      steps={steps}
      currentStep={step}
      onBack={() => setStep((s) => Math.max(0, s - 1))}
      onNext={() => setStep((s) => Math.min(steps.length - 1, s + 1))}
      nextLabel={step === steps.length - 1 ? 'Finish' : 'Continue'}
    >
      <div className="space-y-4">
        <Input label="Workspace name" placeholder="e.g. Client Portal" />
        <p className="text-sm text-am-muted">
          Step {step + 1} content: {steps[step]?.description}
        </p>
      </div>
    </WizardLayout>
  )
}

export const Wizard: Story = {
  name: 'WizardLayout',
  render: () => <WizardDemo />,
}

function KanbanDemo() {
  const [columns, setColumns] = useState<KanbanColumn[]>([
      {
        id: 'todo',
        title: 'To do',
        cards: [
          {
            id: 'c1',
            title: 'Define contrast tokens',
            description: 'Validate 4.5:1 ratio in light and dark mode.',
            tag: <Badge tone="primary">Design</Badge>,
            assignee: <Avatar alt="Ana" initials="AN" size="sm" />,
          },
          {
            id: 'c2',
            title: 'Review keyboard navigation',
            tag: <Badge tone="warning">Accessibility</Badge>,
          },
        ],
      },
      {
        id: 'doing',
        title: 'In progress',
        cards: [
          {
            id: 'c3',
            title: 'Implement SidebarLayout',
            description: 'Include collapsed mode and mobile Drawer.',
            tag: <Badge tone="success">Frontend</Badge>,
            assignee: <Avatar alt="Bruno" initials="BR" size="sm" />,
          },
        ],
      },
      {
        id: 'done',
        title: 'Done',
        cards: [
          {
            id: 'c4',
            title: 'Publish base package',
            meta: 'Yesterday',
          },
        ],
      },
    ])

    const handleMoveCard = (cardId: string, toColumnId: string) => {
      setColumns((prev) => {
        let movedCard: KanbanColumn['cards'][number] | undefined
        const withoutCard = prev.map((col) => {
          const found = col.cards.find((c) => c.id === cardId)
          if (found) movedCard = found
          return { ...col, cards: col.cards.filter((c) => c.id !== cardId) }
        })
        if (!movedCard) return prev
        return withoutCard.map((col) =>
          col.id === toColumnId ? { ...col, cards: [...col.cards, movedCard!] } : col,
        )
      })
    }

    return (
      <div className="p-6">
        <KanbanBoardLayout columns={columns} onMoveCard={handleMoveCard} />
      </div>
    )
}

export const KanbanBoard: Story = {
  name: 'KanbanBoardLayout',
  render: () => <KanbanDemo />,
}

export const Profile: Story = {
  name: 'ProfileLayout',
  render: () => (
    <ProfileLayout
      name="Marina Silva"
      subtitle="Senior Software Engineer · São Paulo, SP"
      initials="MS"
      actions={
        <>
          <Button variant="tertiary" size="sm">
            Message
          </Button>
          <Button variant="primary" size="sm">
            Edit profile
          </Button>
        </>
      }
      stats={[
        { label: 'Projects', value: '24' },
        { label: 'Reviews', value: '148' },
        { label: 'Components', value: '62' },
        { label: 'Coverage', value: '98%' },
      ]}
      tabs={[
        {
          value: 'overview',
          label: 'Overview',
          content: (
            <p className="text-am-muted">
              Specialist in design systems, WCAG 2.2 accessibility, and frontend architecture.
            </p>
          ),
        },
        {
          value: 'activity',
          label: 'Recent activity',
          content: <p className="text-am-muted">Published 7 new advanced layouts today.</p>,
        },
      ]}
    />
  ),
}

function DocsDemo() {
  const [activeToc, setActiveToc] = useState('installation')

  return (
    <DocsLayout
      breadcrumb={
        <Breadcrumb
          variant="slash"
          items={[
            { id: 'docs', label: 'Docs', href: '#docs' },
            { id: 'getting-started', label: 'Getting Started', href: '#start' },
            { id: 'installation', label: 'Installation', current: true },
          ]}
        />
      }
      eyebrow="Getting Started"
      title="Installing @opalacorp/ametista"
      description="Set up semantic design tokens, accessible components, and multi-skin theming in minutes."
      activeTocId={activeToc}
      onSelectToc={setActiveToc}
      prevPage={{ title: 'Introduction', href: '#intro' }}
      nextPage={{ title: 'Semantic Tokens & Skins', href: '#tokens' }}
      sidebar={
        <nav aria-label="Documentation summary" className="space-y-4">
          <div className="space-y-1.5">
            <p className="px-2.5 text-xs font-semibold uppercase tracking-wide text-am-muted">
              Getting Started
            </p>
            <ul className="space-y-1 text-sm">
              <li>
                <a
                  href="#installation"
                  className="flex items-center gap-2 rounded-am-sm bg-am-secondary px-2.5 py-1.5 font-semibold text-am-secondary-fg"
                >
                  <FileText aria-hidden="true" className="size-4" />
                  Installation
                </a>
              </li>
              <li>
                <a
                  href="#tokens"
                  className="flex items-center gap-2 rounded-am-sm px-2.5 py-1.5 text-am-muted hover:bg-am-surface-muted hover:text-am-foreground"
                >
                  <Layers aria-hidden="true" className="size-4" />
                  Semantic tokens
                </a>
              </li>
            </ul>
          </div>
        </nav>
      }
      toc={[
        { id: 'installation', label: 'Installation', level: 2 },
        { id: 'requirements', label: 'Minimum requirements', level: 3 },
        { id: 'provider', label: 'ThemeProvider setup', level: 2 },
        { id: 'tokens', label: 'Semantic tokens', level: 2 },
      ]}
    >
      <section className="space-y-3">
        <h2 id="installation" className="text-xl font-bold tracking-tight">
          Package installation
        </h2>
        <p className="text-am-muted">
          Install the package and its peer dependencies using your preferred package manager:
        </p>
        <pre className="overflow-x-auto rounded-am-lg border border-am-border bg-am-surface-muted p-4 font-mono text-sm text-am-foreground">
          <code>npm install @opalacorp/ametista</code>
        </pre>
      </section>

      <section className="space-y-3">
        <h3 id="requirements" className="text-lg font-semibold">
          Minimum requirements
        </h3>
        <p className="text-am-muted">
          Ametista targets React 19, TypeScript 5.8+, and Tailwind CSS v4 with native CSS custom
          properties.
        </p>
      </section>

      <Alert tone="info" title="Accessibility by default">
        All interactive primitives follow WCAG 2.2 Level AA, including focus restoration and
        reduced-motion support.
      </Alert>

      <section className="space-y-3">
        <h2 id="provider" className="text-xl font-bold tracking-tight">
          ThemeProvider setup
        </h2>
        <p className="text-am-muted">
          Wrap your application root with ThemeProvider to enable automatic skin switching across
          ametista, opala, and high-contrast modes.
        </p>
      </section>

      <section className="space-y-3">
        <h2 id="tokens" className="text-xl font-bold tracking-tight">
          Semantic tokens
        </h2>
        <p className="text-am-muted">
          Every surface, border, and foreground color resolves through semantic variables validated
          against minimum contrast ratios.
        </p>
      </section>
    </DocsLayout>
  )
}

export const Documentation: Story = {
  name: 'DocsLayout',
  render: () => <DocsDemo />,
}
