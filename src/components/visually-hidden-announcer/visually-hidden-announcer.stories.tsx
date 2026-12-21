import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Button } from '../button'
import {
  AnnouncerProvider,
  VisuallyHiddenAnnouncer,
  useAnnouncer,
} from './visually-hidden-announcer'

const meta = {
  title: 'Components/Feedback/VisuallyHiddenAnnouncer',
  component: VisuallyHiddenAnnouncer,
  tags: ['autodocs'],
  args: {
    message: 'Changes saved automatically.',
    politeness: 'polite',
  },
  parameters: {
    docs: {
      description: {
        component:
          'Persistent screen-reader live region announcer with polite (role="status") and assertive (role="alert") channels, repeat-announcement key support, and an optional AnnouncerProvider + useAnnouncer hook.',
      },
    },
  },
} satisfies Meta<typeof VisuallyHiddenAnnouncer>

export default meta
type Story = StoryObj<typeof meta>

function DeclarativeDemo() {
  const [count, setCount] = useState(0)
  const [message, setMessage] = useState('')

  return (
    <div className="flex flex-col items-start gap-3">
      <div className="flex flex-wrap gap-2">
        <Button
          onClick={() => {
            const next = count + 1
            setCount(next)
            setMessage(`Cart updated: ${next} ${next === 1 ? 'item' : 'items'}`)
          }}
        >
          Add item ({count})
        </Button>
      </div>
      <p className="text-xs text-am-muted">
        Last announced (visually hidden to sighted users):{' '}
        <span className="font-medium text-am-foreground">{message || 'None yet'}</span>
      </p>
      <VisuallyHiddenAnnouncer message={message} politeness="polite" announcementKey={count} />
    </div>
  )
}

export const Declarative: Story = {
  render: () => <DeclarativeDemo />,
}

function ProviderControls() {
  const { announce, clear } = useAnnouncer()
  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="secondary" onClick={() => announce('Search results updated')}>
        Announce polite
      </Button>
      <Button
        variant="danger"
        onClick={() => announce('Session expiring in 30 seconds', { politeness: 'assertive' })}
      >
        Announce assertive
      </Button>
      <Button variant="tertiary" onClick={clear}>
        Clear
      </Button>
    </div>
  )
}

export const WithProvider: Story = {
  render: () => (
    <AnnouncerProvider clearAfterMs={5000}>
      <ProviderControls />
    </AnnouncerProvider>
  ),
}
