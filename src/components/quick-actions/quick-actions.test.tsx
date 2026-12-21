import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { PlusIcon, SearchIcon, UploadIcon } from '../icon'
import { QuickActions } from './quick-actions'

describe('QuickActions', () => {
  it('renders shortcut buttons and links with accessible semantics and passes axe-core checks', async () => {
    const onCreate = vi.fn()

    const { container } = render(
      <QuickActions
        title="Workspace shortcuts"
        items={[
          {
            id: 'new',
            label: 'New document',
            description: 'Start from a clean draft',
            icon: <PlusIcon className="size-5" />,
            shortcut: 'N',
            tone: 'primary',
            onClick: onCreate,
          },
          {
            id: 'upload',
            label: 'Upload file',
            icon: <UploadIcon className="size-5" />,
            disabled: true,
            onClick: vi.fn(),
          },
          {
            id: 'search',
            label: 'Search archive',
            icon: <SearchIcon className="size-5" />,
            href: 'https://opala.example/search',
            target: '_blank',
          },
        ]}
      />,
    )

    expect(screen.getByRole('region', { name: 'Workspace shortcuts' })).toBeInTheDocument()
    const newBtn = screen.getByRole('button', { name: /New document/i })
    const disabledBtn = screen.getByRole('button', { name: /Upload file/i })
    const link = screen.getByRole('link', { name: /Search archive/i })

    expect(disabledBtn).toBeDisabled()
    expect(link).toHaveAttribute('href', 'https://opala.example/search')
    expect(link).toHaveAttribute('rel', 'noreferrer noopener')

    const user = userEvent.setup()
    await user.click(newBtn)
    expect(onCreate).toHaveBeenCalledTimes(1)

    await expectNoA11yViolations(container)
  })

  it('supports row layout and empty fallback message', async () => {
    const { container, rerender } = render(
      <QuickActions
        layout="row"
        columns={2}
        label="Quick tools"
        items={[
          {
            id: 'a',
            label: 'Create task',
            description: 'Assign to sprint',
            icon: <PlusIcon className="size-5" />,
            shortcut: 'C',
          },
        ]}
      />,
    )

    expect(screen.getByRole('region', { name: 'Quick tools' })).toBeInTheDocument()
    expect(screen.getByText('C')).toBeInTheDocument()
    await expectNoA11yViolations(container)

    rerender(<QuickActions items={[]} emptyMessage="No shortcuts configured." />)
    expect(screen.getByText('No shortcuts configured.')).toBeInTheDocument()
    await expectNoA11yViolations(container)
  })
})
