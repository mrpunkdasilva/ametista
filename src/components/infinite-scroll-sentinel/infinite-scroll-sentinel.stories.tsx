import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { useState } from 'react'
import { InfiniteScrollSentinel } from './infinite-scroll-sentinel'

const meta = {
  title: 'Components/Navigation/InfiniteScrollSentinel',
  component: InfiniteScrollSentinel,
  tags: ['autodocs'],
  args: {
    hasMore: true,
    loading: false,
    autoLoad: false,
    onLoadMore: fn(),
  },
  parameters: {
    docs: {
      description: {
        component:
          'IntersectionObserver load-more trigger paired with a keyboard-accessible manual fallback button and reserved vertical space to prevent CLS.',
      },
    },
  },
} satisfies Meta<typeof InfiniteScrollSentinel>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Loading: Story = {
  args: {
    loading: true,
  },
}

export const ErrorState: Story = {
  args: {
    error: 'Failed to load additional items.',
    onRetry: fn(),
  },
}

export const EndOfList: Story = {
  args: {
    hasMore: false,
  },
}

function InteractiveListDemo() {
  const [items, setItems] = useState(['Item 1', 'Item 2', 'Item 3'])
  const [loading, setLoading] = useState(false)

  const loadMore = () => {
    if (loading) return
    setLoading(true)
    setTimeout(() => {
      setItems((prev) => [
        ...prev,
        `Item ${prev.length + 1}`,
        `Item ${prev.length + 2}`,
        `Item ${prev.length + 3}`,
      ])
      setLoading(false)
    }, 400)
  }

  return (
    <div className="flex max-w-md flex-col gap-2">
      <ul className="m-0 flex list-none flex-col gap-2 p-0">
        {items.map((item) => (
          <li
            key={item}
            className="rounded-am-md border border-am-border bg-am-surface px-3 py-2 text-sm text-am-foreground"
          >
            {item}
          </li>
        ))}
      </ul>
      <InfiniteScrollSentinel
        hasMore={items.length < 9}
        loading={loading}
        autoLoad={false}
        onLoadMore={loadMore}
      />
    </div>
  )
}

export const InteractiveList: Story = {
  render: () => <InteractiveListDemo />,
}
