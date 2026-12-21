import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { ResizablePanel } from './resizable-panel'

describe('ResizablePanel', () => {
  it('renders both panes with an accessible window splitter and passes axe-core', async () => {
    const { container } = render(
      <ResizablePanel
        primary={<p>Primary pane</p>}
        secondary={<p>Secondary pane</p>}
        primaryLabel="Navigation"
        secondaryLabel="Editor"
        defaultSize={40}
      />,
    )

    expect(screen.getByRole('region', { name: 'Navigation' })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Editor' })).toBeInTheDocument()

    const separator = screen.getByRole('separator', { name: 'Resize panels' })
    expect(separator).toHaveAttribute('aria-orientation', 'vertical')
    expect(separator).toHaveAttribute('aria-valuenow', '40')
    expect(separator).toHaveAttribute('aria-valuemin', '20')
    expect(separator).toHaveAttribute('aria-valuemax', '80')

    await expectNoA11yViolations(container)
  })

  it('supports keyboard resizing with Arrow keys, Shift+Arrow, Home, End, and Enter reset', async () => {
    const user = userEvent.setup()
    const onResize = vi.fn()

    render(
      <ResizablePanel
        primary={<div>Left</div>}
        secondary={<div>Right</div>}
        defaultSize={50}
        minSize={20}
        maxSize={80}
        step={5}
        largeStep={15}
        onResize={onResize}
      />,
    )

    const separator = screen.getByRole('separator', { name: 'Resize panels' })
    separator.focus()
    expect(separator).toHaveFocus()

    await user.keyboard('{ArrowRight}')
    expect(separator).toHaveAttribute('aria-valuenow', '55')
    expect(onResize).toHaveBeenLastCalledWith(55)

    await user.keyboard('{Shift>}{ArrowLeft}{/Shift}')
    expect(separator).toHaveAttribute('aria-valuenow', '40')
    expect(onResize).toHaveBeenLastCalledWith(40)

    await user.keyboard('{Home}')
    expect(separator).toHaveAttribute('aria-valuenow', '20')

    await user.keyboard('{End}')
    expect(separator).toHaveAttribute('aria-valuenow', '80')

    await user.keyboard('{Enter}')
    expect(separator).toHaveAttribute('aria-valuenow', '50')
  })

  it('supports vertical layout orientation with ArrowUp and ArrowDown', async () => {
    const user = userEvent.setup()

    render(
      <ResizablePanel
        orientation="vertical"
        primary={<div>Top</div>}
        secondary={<div>Bottom</div>}
        defaultSize={50}
      />,
    )

    const separator = screen.getByRole('separator', { name: 'Resize panels' })
    expect(separator).toHaveAttribute('aria-orientation', 'horizontal')

    separator.focus()
    await user.keyboard('{ArrowDown}')
    expect(separator).toHaveAttribute('aria-valuenow', '55')

    await user.keyboard('{ArrowUp}')
    expect(separator).toHaveAttribute('aria-valuenow', '50')
  })

  it('does not resize when disabled', async () => {
    const user = userEvent.setup()
    const onResize = vi.fn()

    render(
      <ResizablePanel
        primary={<div>Left</div>}
        secondary={<div>Right</div>}
        disabled
        onResize={onResize}
      />,
    )

    const separator = screen.getByRole('separator', { name: 'Resize panels' })
    expect(separator).toHaveAttribute('tabindex', '-1')
    expect(separator).toHaveAttribute('aria-disabled', 'true')

    separator.focus()
    await user.keyboard('{ArrowRight}')
    expect(onResize).not.toHaveBeenCalled()
  })
})
