import type { Meta, StoryObj } from '@storybook/react-vite'
import { Breadcrumb } from './breadcrumb'

const meta: Meta<typeof Breadcrumb> = {
  title: 'Sections/Navigation/Breadcrumb',
  component: Breadcrumb,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Accessible structural navigation trail (`<nav>` + `<ol>`) with `default`, `pills`, and `slash` variants, and automatic ellipsis collapsing.',
      },
    },
  },
}

export default meta

type Story = StoryObj<typeof Breadcrumb>

export const Default: Story = {
  render: () => (
    <div className="mx-auto max-w-3xl p-6 sm:p-8">
      <Breadcrumb
        items={[
          { id: 'home', label: 'Home', href: '#home' },
          { id: 'pharmacy', label: 'Pharmacy', href: '#pharmacy' },
          { id: 'vitamins', label: 'Vitamins', current: true },
        ]}
      />
    </div>
  ),
}

export const Pills: Story = {
  render: () => (
    <div className="mx-auto max-w-3xl p-6 sm:p-8">
      <Breadcrumb
        variant="pills"
        items={[
          { id: 'home', label: 'Home', href: '#home' },
          { id: 'docs', label: 'Documentation', href: '#docs' },
          { id: 'nav', label: 'Navigation', current: true },
        ]}
      />
    </div>
  ),
}

export const CollapsedWithEllipsis: Story = {
  render: () => (
    <div className="mx-auto max-w-3xl p-6 sm:p-8">
      <Breadcrumb
        variant="slash"
        maxItems={3}
        items={[
          { id: '1', label: 'Home', href: '#1' },
          { id: '2', label: 'Catalog', href: '#2' },
          { id: '3', label: 'Medications', href: '#3' },
          { id: '4', label: 'Cardiovascular', href: '#4' },
          { id: '5', label: 'Losartan 50mg', current: true },
        ]}
      />
    </div>
  ),
}
