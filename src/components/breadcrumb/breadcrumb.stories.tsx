import type { Meta, StoryObj } from '@storybook/react-vite'
import { HomeIcon } from '../icon'
import { Breadcrumb } from './breadcrumb'

const meta = {
  title: 'Components/Navigation/Breadcrumb',
  component: Breadcrumb,
  tags: ['autodocs'],
  args: {
    items: [
      { label: 'Home', href: '#home' },
      { label: 'Design System', href: '#design-system' },
      { label: 'Navigation', href: '#navigation' },
      { label: 'Breadcrumb' },
    ],
  },
  parameters: {
    docs: {
      description: {
        component:
          'Semantic breadcrumb trail inside a labeled `<nav>` landmark and `<ol>`, marking the active location with `aria-current="page"`.',
      },
    },
  },
} satisfies Meta<typeof Breadcrumb>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithIcons: Story = {
  args: {
    items: [
      { label: 'Home', href: '#home', icon: <HomeIcon aria-hidden="true" className="size-4" /> },
      { label: 'Projects', href: '#projects' },
      { label: 'Ametista UI' },
    ],
  },
}

export const CollapsedTrail: Story = {
  args: {
    maxItems: 3,
    items: [
      { label: 'Home', href: '#home' },
      { label: 'Organization', href: '#org' },
      { label: 'Engineering', href: '#eng' },
      { label: 'Components', href: '#components' },
      { label: 'Breadcrumb' },
    ],
  },
}

export const CustomSeparator: Story = {
  args: {
    separator: <span className="px-0.5 text-am-muted">/</span>,
  },
}
