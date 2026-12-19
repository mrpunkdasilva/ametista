import type { Meta, StoryObj } from '@storybook/react-vite'
import { LogOut, Search, Settings, User } from 'lucide-react'
import { useState } from 'react'
import { fn } from 'storybook/test'
import { Button } from '../../components/button/button'
import { Input } from '../../components/input/input'
import { NotificationButton } from '../../components/notification-button/notification-button'
import { Logo } from '../logos/logo'
import { AvatarMenu } from '../menus/avatar-menu'
import { HamburgerMenu } from '../menus/hamburger-menu'
import { Breadcrumb } from '../navigation/breadcrumb'
import { TopNavigation, type TopNavigationItem } from '../navigation/top-navigation'
import { DashboardHeader } from './dashboard-header'
import { AnnouncementBar, Header, type HeaderProps } from './header'
import { SubHeader } from './sub-header'

const baseNavItems = [
  { id: 'home', label: 'Home' },
  { id: 'products', label: 'Products' },
  { id: 'docs', label: 'Documentation' },
] as const

function InteractiveHeader({
  navVariant = 'underline',
  withSearch = false,
  withAnnouncement = false,
  ...headerProps
}: Omit<
  HeaderProps,
  'brand' | 'navigation' | 'actions' | 'mobileMenu' | 'search' | 'announcement'
> & {
  navVariant?: 'underline' | 'pill' | 'minimal'
  withSearch?: boolean
  withAnnouncement?: boolean
}) {
  const [activeId, setActiveId] = useState<string>('home')
  const [query, setQuery] = useState('')

  const items: TopNavigationItem[] = baseNavItems.map((item) => ({
    id: item.id,
    label: item.label,
    active: activeId === item.id,
    onClick: () => setActiveId(item.id),
  }))

  return (
    <Header
      brand={<Logo name="Ametista" href="#home" />}
      navigation={<TopNavigation items={items} variant={navVariant} />}
      announcement={
        withAnnouncement ? (
          <AnnouncementBar dismissible>New Design System version available.</AnnouncementBar>
        ) : undefined
      }
      search={
        withSearch ? (
          <Input
            label="Search"
            hideLabel
            placeholder="Search..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            prefix={<Search aria-hidden="true" className="size-4" />}
            className="w-56"
          />
        ) : undefined
      }
      actions={
        <>
          <Button variant="tertiary" size="sm" onClick={fn()}>
            Sign in
          </Button>
          <AvatarMenu
            user={{ name: 'Ana Clara', email: 'ana@opala.dev', initials: 'AC' }}
            items={[
              {
                id: 'profile',
                label: 'Profile',
                icon: <User aria-hidden="true" className="size-4" />,
                onSelect: fn(),
              },
              {
                id: 'settings',
                label: 'Settings',
                icon: <Settings aria-hidden="true" className="size-4" />,
                onSelect: fn(),
              },
              {
                id: 'logout',
                label: 'Sign out',
                icon: <LogOut aria-hidden="true" className="size-4" />,
                danger: true,
                separatorBefore: true,
                onSelect: fn(),
              },
            ]}
          />
        </>
      }
      mobileMenu={<HamburgerMenu items={items} />}
      {...headerProps}
    />
  )
}

function InteractiveDashboardHeader() {
  const [query, setQuery] = useState('')
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [activeNav, setActiveNav] = useState('overview')

  const sidebarItems = [
    { id: 'overview', label: 'Overview' },
    { id: 'reports', label: 'Reports' },
    { id: 'team', label: 'Team' },
    { id: 'settings', label: 'Settings' },
  ]

  return (
    <div className="min-h-64 bg-am-background text-am-foreground">
      <DashboardHeader
        brand={<Logo name="Ametista" preset="orbital" />}
        title="Analytics"
        onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
        notifications={
          <NotificationButton
            notifications={[
              {
                id: '1',
                title: 'Monthly report ready',
                description: 'December data is now available.',
                time: 'Now',
              },
              {
                id: '2',
                title: 'New team member',
                description: 'Lucas joined the Ametista workspace.',
                time: '18 min ago',
              },
            ]}
          />
        }
        search={
          <Input
            label="Search dashboard"
            hideLabel
            placeholder="Search metrics or reports..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            prefix={<Search aria-hidden="true" className="size-4" />}
          />
        }
        userMenu={
          <AvatarMenu
            user={{ name: 'Ana Clara', email: 'ana@opala.dev', initials: 'AC' }}
            items={[
              {
                id: 'profile',
                label: 'Profile',
                icon: <User aria-hidden="true" className="size-4" />,
                onSelect: fn(),
              },
              {
                id: 'logout',
                label: 'Sign out',
                icon: <LogOut aria-hidden="true" className="size-4" />,
                danger: true,
                onSelect: fn(),
              },
            ]}
          />
        }
      />
      <div className="mx-auto flex max-w-7xl gap-6 px-4 py-6 sm:px-6">
        {sidebarOpen ? (
          <aside
            aria-label="Sidebar menu"
            className="w-56 shrink-0 rounded-am-lg border border-am-border bg-am-surface p-3"
          >
            <nav aria-label="Dashboard navigation">
              <ul className="flex flex-col gap-1">
                {sidebarItems.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      aria-current={activeNav === item.id ? 'page' : undefined}
                      onClick={() => setActiveNav(item.id)}
                      className={
                        activeNav === item.id
                          ? 'flex min-h-10 w-full cursor-pointer items-center rounded-am-md bg-am-secondary px-3 py-2 text-left text-sm font-semibold text-am-secondary-fg'
                          : 'flex min-h-10 w-full cursor-pointer items-center rounded-am-md px-3 py-2 text-left text-sm font-medium text-am-muted transition-colors hover:bg-am-surface-muted hover:text-am-foreground'
                      }
                    >
                      {item.label}
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>
        ) : null}
        <div className="flex-1 rounded-am-lg border border-am-border bg-am-surface-muted p-6 text-sm text-am-muted">
          Active section:{' '}
          <strong className="text-am-foreground">
            {sidebarItems.find((i) => i.id === activeNav)?.label}
          </strong>
        </div>
      </div>
    </div>
  )
}

const meta: Meta<typeof Header> = {
  title: 'Sections/Structure/Header',
  component: Header,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Responsive header (`<header>`) with interactive navigation, `surface`, `muted`, `glass`, `floating`, and `transparent` variants, `left`/`center` alignment, search, and `AnnouncementBar`.',
      },
    },
  },
}

export default meta

type Story = StoryObj<typeof Header>

export const Default: Story = {
  render: () => <InteractiveHeader />,
}

export const CenteredNavigation: Story = {
  render: () => <InteractiveHeader align="center" navVariant="pill" />,
}

export const FloatingHeader: Story = {
  render: () => <InteractiveHeader variant="floating" align="center" />,
}

export const WithAnnouncementAndSearch: Story = {
  render: () => <InteractiveHeader size="lg" withAnnouncement withSearch />,
}

export const WithSubHeader: Story = {
  render: () => (
    <div>
      <InteractiveHeader />
      <SubHeader
        breadcrumb={
          <Breadcrumb
            items={[
              { id: 'home', label: 'Home', href: '#home' },
              { id: 'projects', label: 'Projects', href: '#projects' },
              { id: 'ametista', label: 'Ametista', current: true },
            ]}
          />
        }
        title="Component Dashboard"
        description="Manage tokens, themes, and documentation in one place."
        actions={
          <>
            <Button variant="secondary" size="sm">
              Export
            </Button>
            <Button variant="primary" size="sm">
              New item
            </Button>
          </>
        }
      />
    </div>
  ),
}

export const DashboardTopBar: Story = {
  render: () => <InteractiveDashboardHeader />,
}
