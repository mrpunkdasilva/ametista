import type { Meta, StoryObj } from '@storybook/react-vite'
import { Header } from '../headers/header'
import { Logo } from '../logos/logo'
import { Breadcrumb } from './breadcrumb'
import { SidebarNavigation } from './sidebar-navigation'
import { TableOfContents } from './table-of-contents'
import { TopNavigation } from './top-navigation'

const meta: Meta = {
  title: 'Sections/Navigation/Combined Navigation',
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Complete example combining Header, TopNavigation, SidebarNavigation, Breadcrumb, and TableOfContents.',
      },
    },
  },
}

export default meta

type Story = StoryObj

export const Complete: Story = {
  render: () => (
    <div className="min-h-96 bg-am-background">
      <Header
        brand={<Logo name="Ametista" />}
        navigation={
          <TopNavigation
            variant="pill"
            items={[
              { id: 'docs', label: 'Docs', active: true },
              { id: 'components', label: 'Components' },
              { id: 'themes', label: 'Themes' },
            ]}
          />
        }
      />
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12">
        <div className="lg:col-span-3">
          <SidebarNavigation
            groups={[
              {
                id: 'guide',
                title: 'Guide',
                items: [
                  { id: 'start', label: 'Getting started', active: true },
                  { id: 'tokens', label: 'Tokens' },
                ],
              },
            ]}
          />
        </div>
        <div className="space-y-4 lg:col-span-6">
          <Breadcrumb
            variant="pills"
            items={[
              { id: 'home', label: 'Home', href: '#home' },
              { id: 'docs', label: 'Docs', href: '#docs' },
              { id: 'start', label: 'Getting started', current: true },
            ]}
          />
          <div className="rounded-am-lg border border-am-border bg-am-surface p-6">
            <h1 className="text-xl font-bold">Combined Navigation</h1>
            <p className="mt-2 text-sm text-am-muted">
              Integrated Header, TopNavigation, SidebarNavigation, Breadcrumb, and TableOfContents.
            </p>
          </div>
        </div>
        <div className="lg:col-span-3">
          <TableOfContents
            activeId="usage"
            items={[
              { id: 'usage', label: 'How to use', level: 2 },
              { id: 'props', label: 'Properties', level: 2 },
            ]}
          />
        </div>
      </div>
    </div>
  ),
}
