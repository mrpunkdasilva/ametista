import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { CopyIcon, EditIcon, SparklesIcon, TrashIcon } from '../icon'
import { ActionBar, type ActionBarItem } from './action-bar'

const sampleItems: ActionBarItem[] = [
  {
    id: 'summarize',
    label: 'Summarize',
    icon: <SparklesIcon aria-hidden="true" className="size-4" />,
    tone: 'primary',
    shortcut: 'S',
  },
  {
    id: 'rewrite',
    label: 'Rewrite',
    icon: <EditIcon aria-hidden="true" className="size-4" />,
    pressed: false,
  },
  {
    id: 'copy',
    label: 'Copy',
    icon: <CopyIcon aria-hidden="true" className="size-4" />,
    disabled: true,
  },
  {
    id: 'delete',
    label: 'Delete',
    icon: <TrashIcon aria-hidden="true" className="size-4" />,
    tone: 'danger',
  },
]

describe('ActionBar', () => {
  it('renders toolbar landmark, selection status, and passes axe-core checks', async () => {
    const { container } = render(
      <ActionBar items={sampleItems} selectionCount={3} onDismiss={vi.fn()} />,
    )

    const toolbar = screen.getByRole('toolbar', { name: 'Actions toolbar' })
    expect(toolbar).toHaveAttribute('aria-orientation', 'horizontal')
    expect(screen.getByRole('status')).toHaveTextContent('3 selected')
    expect(screen.getByRole('button', { name: 'Summarize' })).toHaveAttribute('tabindex', '0')
    expect(screen.getByRole('button', { name: 'Rewrite' })).toHaveAttribute('tabindex', '-1')

    await expectNoA11yViolations(container)
  })

  it('supports roving tabindex arrow-key navigation skipping disabled items and Home/End', async () => {
    const user = userEvent.setup()
    const onDismiss = vi.fn()

    render(<ActionBar items={sampleItems} onDismiss={onDismiss} />)

    const summarizeBtn = screen.getByRole('button', { name: 'Summarize' })
    const rewriteBtn = screen.getByRole('button', { name: 'Rewrite' })
    const deleteBtn = screen.getByRole('button', { name: 'Delete' })
    const dismissBtn = screen.getByRole('button', { name: 'Dismiss toolbar' })

    summarizeBtn.focus()
    expect(summarizeBtn).toHaveFocus()

    await user.keyboard('{ArrowRight}')
    expect(rewriteBtn).toHaveFocus()
    expect(rewriteBtn).toHaveAttribute('tabindex', '0')
    expect(summarizeBtn).toHaveAttribute('tabindex', '-1')

    // Skips disabled Copy button and lands on Delete
    await user.keyboard('{ArrowRight}')
    expect(deleteBtn).toHaveFocus()

    await user.keyboard('{End}')
    expect(dismissBtn).toHaveFocus()

    await user.keyboard('{Home}')
    expect(summarizeBtn).toHaveFocus()

    // Wraps backwards to Dismiss
    await user.keyboard('{ArrowLeft}')
    expect(dismissBtn).toHaveFocus()

    await user.keyboard('{Escape}')
    expect(onDismiss).toHaveBeenCalledTimes(1)
  })

  it('supports vertical orientation arrow keys and invokes action callbacks', async () => {
    const user = userEvent.setup()
    const onAction = vi.fn()
    const onSummarize = vi.fn()

    const items: ActionBarItem[] = [
      { id: 'summarize', label: 'Summarize', onClick: onSummarize },
      { id: 'rewrite', label: 'Rewrite', pressed: true },
    ]

    render(<ActionBar items={items} orientation="vertical" onAction={onAction} />)

    const toolbar = screen.getByRole('toolbar')
    expect(toolbar).toHaveAttribute('aria-orientation', 'vertical')

    const summarizeBtn = screen.getByRole('button', { name: 'Summarize' })
    const rewriteBtn = screen.getByRole('button', { name: 'Rewrite' })
    expect(rewriteBtn).toHaveAttribute('aria-pressed', 'true')

    summarizeBtn.focus()
    await user.keyboard('{ArrowDown}')
    expect(rewriteBtn).toHaveFocus()

    await user.keyboard('{ArrowUp}')
    expect(summarizeBtn).toHaveFocus()

    await user.click(summarizeBtn)
    expect(onSummarize).toHaveBeenCalledTimes(1)
    expect(onAction).toHaveBeenCalledWith(items[0])
  })

  it('supports icon-only actions with accessible labels', async () => {
    const { container } = render(
      <ActionBar
        placement="docked"
        items={[
          {
            id: 'copy',
            label: 'Copy selection',
            icon: <CopyIcon aria-hidden="true" className="size-4" />,
            iconOnly: true,
          },
        ]}
      />,
    )

    expect(screen.getByRole('button', { name: 'Copy selection' })).toBeInTheDocument()
    await expectNoA11yViolations(container)
  })
})
