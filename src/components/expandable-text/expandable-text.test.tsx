import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { ExpandableText } from './expandable-text'

const longParagraph =
  'Ametista provides accessible, theme-aware user interface building blocks designed for high-contrast legibility, predictable keyboard navigation, and zero layout shift across light, dark, and high-contrast skins.'

describe('ExpandableText', () => {
  it('renders truncated text with an accessible toggle button and passes axe-core', async () => {
    const { container } = render(<ExpandableText text={longParagraph} lines={2} />)

    const button = screen.getByRole('button', { name: 'Read more' })
    expect(button).toHaveAttribute('aria-expanded', 'false')
    expect(button).toHaveAttribute('aria-controls')

    await expectNoA11yViolations(container)
  })

  it('toggles between Read more and Read less and updates aria-expanded', async () => {
    const user = userEvent.setup()
    const onExpandedChange = vi.fn()

    const { container } = render(
      <ExpandableText text={longParagraph} maxChars={80} onExpandedChange={onExpandedChange} />,
    )

    expect(screen.queryByText(longParagraph)).not.toBeInTheDocument()

    const toggle = screen.getByRole('button', { name: 'Read more' })
    await user.click(toggle)

    expect(onExpandedChange).toHaveBeenCalledWith(true)
    expect(screen.getByText(longParagraph)).toBeInTheDocument()

    const collapseBtn = screen.getByRole('button', { name: 'Read less' })
    expect(collapseBtn).toHaveAttribute('aria-expanded', 'true')

    await expectNoA11yViolations(container)

    await user.click(collapseBtn)
    expect(onExpandedChange).toHaveBeenCalledWith(false)
    expect(screen.getByRole('button', { name: 'Read more' })).toHaveAttribute(
      'aria-expanded',
      'false',
    )
  })

  it('does not render toggle button for short text unless alwaysShowToggle is true', () => {
    const { rerender } = render(<ExpandableText text="Short note." lines={3} />)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()

    rerender(<ExpandableText text="Short note." lines={3} alwaysShowToggle />)
    expect(screen.getByRole('button', { name: 'Read more' })).toBeInTheDocument()
  })
})
