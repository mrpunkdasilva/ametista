import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { TableOfContents } from './table-of-contents'

const meta: Meta<typeof TableOfContents> = {
  title: 'Sections/Navigation/TableOfContents',
  component: TableOfContents,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: 'Anchor summary ("On this page") for documentation and long-form articles.',
      },
    },
  },
}

export default meta

type Story = StoryObj<typeof TableOfContents>

function TableOfContentsDemo() {
  const [activeId, setActiveId] = useState('installation')
  return (
    <div className="mx-auto max-w-xs p-6 sm:p-8">
      <TableOfContents
        activeId={activeId}
        onSelect={setActiveId}
        items={[
          { id: 'intro', label: 'Introduction', level: 2 },
          { id: 'installation', label: 'Installation', level: 2 },
          { id: 'tokens', label: 'Semantic tokens', level: 3 },
          { id: 'accessibility', label: 'Accessibility', level: 2 },
          { id: 'examples', label: 'Usage examples', level: 2 },
        ]}
      />
    </div>
  )
}

export const Default: Story = { render: () => <TableOfContentsDemo /> }
