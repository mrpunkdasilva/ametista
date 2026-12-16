import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Logo } from '../logos/logo'
import { Footer } from './footer'

const defaultColumns = [
  {
    title: 'Product',
    links: [
      { label: 'Components', href: '#components' },
      { label: 'Tokens', href: '#tokens' },
      { label: 'Accessibility', href: '#accessibility' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'Documentation', href: '#docs' },
      { label: 'Usage guide', href: '#guide' },
      { label: 'Changelog', href: '#changelog' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About', href: '#about' },
      { label: 'Contact', href: '#contact' },
    ],
  },
]

const meta: Meta<typeof Footer> = {
  title: 'Sections/Structure/Footer',
  component: Footer,
  tags: ['autodocs'],
  args: {
    brand: <Logo name="Ametista" />,
    description: 'Opala design system focused on accessibility, clarity, and speed.',
    columns: defaultColumns,
    copyright: '© 2026 Opala Consultoria. All rights reserved.',
    bottomLinks: [
      { label: 'Privacy', href: '#privacy' },
      { label: 'Terms', href: '#terms' },
    ],
  },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Semantic footer (`<footer>`) with `columns`, `centered`, and `minimal` layouts, optional newsletter, and bottom bar.',
      },
    },
  },
}

export default meta

type Story = StoryObj<typeof Footer>

export const Default: Story = {}

export const WithNewsletter: Story = {
  args: {
    variant: 'muted',
    columns: defaultColumns.slice(0, 2),
    newsletter: {
      title: 'Newsletter',
      description: 'Receive release updates and new component announcements.',
      onSubmit: fn(),
    },
  },
}

export const Centered: Story = {
  args: {
    layout: 'centered',
    columns: defaultColumns.slice(0, 1),
  },
}

export const Minimal: Story = {
  args: {
    layout: 'minimal',
  },
}
