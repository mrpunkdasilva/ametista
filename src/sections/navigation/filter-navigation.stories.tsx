import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { FilterNavigation } from './filter-navigation'

const meta: Meta<typeof FilterNavigation> = {
  title: 'Sections/Navigation/FilterNavigation',
  component: FilterNavigation,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: 'Scrollable horizontal bar of categories and filters with item counts.',
      },
    },
  },
}

export default meta

type Story = StoryObj<typeof FilterNavigation>

function FilterNavDemo() {
  const [active, setActive] = useState('all')
  return (
    <div className="mx-auto max-w-4xl p-6 sm:p-8">
      <FilterNavigation
        items={[
          {
            id: 'all',
            label: 'All',
            count: 128,
            active: active === 'all',
            onClick: () => setActive('all'),
          },
          {
            id: 'generics',
            label: 'Generics',
            count: 46,
            active: active === 'generics',
            onClick: () => setActive('generics'),
          },
          {
            id: 'vitamins',
            label: 'Vitamins',
            count: 32,
            active: active === 'vitamins',
            onClick: () => setActive('vitamins'),
          },
          {
            id: 'dermo',
            label: 'Skincare',
            count: 29,
            active: active === 'dermo',
            onClick: () => setActive('dermo'),
          },
          {
            id: 'child',
            label: 'Kids',
            count: 21,
            active: active === 'child',
            onClick: () => setActive('child'),
          },
        ]}
      />
    </div>
  )
}

export const Default: Story = { render: () => <FilterNavDemo /> }
