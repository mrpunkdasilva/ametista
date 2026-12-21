import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { AiModelSelector, defaultAiModes } from './ai-model-selector'

describe('AiModelSelector', () => {
  it('renders intent-oriented modes without technical jargon and passes axe-core', async () => {
    const { container } = render(
      <AiModelSelector
        showLabel
        label="Response mode"
        helperText="Choose how the assistant balances accuracy and creativity."
      />,
    )

    expect(screen.getByRole('radiogroup', { name: 'Response mode' })).toBeInTheDocument()
    const radios = screen.getAllByRole('radio')
    expect(radios).toHaveLength(defaultAiModes.length)
    expect(radios[0]).toHaveAttribute('aria-checked', 'true')
    expect(radios[0]).toHaveAttribute('tabindex', '0')
    expect(radios[1]).toHaveAttribute('tabindex', '-1')

    expect(screen.queryByText(/temperature|top_p/i)).not.toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('moves selection and DOM focus with arrow keys, Home, and End', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()

    render(<AiModelSelector defaultValue="precise" onChange={onChange} />)

    const precise = screen.getByRole('radio', { name: /Precise/i })
    const balanced = screen.getByRole('radio', { name: /Balanced/i })
    const fast = screen.getByRole('radio', { name: /Fast/i })

    precise.focus()
    expect(precise).toHaveFocus()

    await user.keyboard('{ArrowRight}')
    expect(balanced).toHaveFocus()
    expect(balanced).toHaveAttribute('aria-checked', 'true')
    expect(onChange).toHaveBeenLastCalledWith('balanced', defaultAiModes[1])

    await user.keyboard('{End}')
    expect(fast).toHaveFocus()
    expect(fast).toHaveAttribute('aria-checked', 'true')

    await user.keyboard('{Home}')
    expect(precise).toHaveFocus()
    expect(precise).toHaveAttribute('aria-checked', 'true')
  })

  it('renders segmented and compact variants accessibly while skipping disabled options', async () => {
    const user = userEvent.setup()
    const modes = [
      ...defaultAiModes.slice(0, 1),
      { ...defaultAiModes[1]!, disabled: true },
      ...defaultAiModes.slice(2),
    ]

    const { container, rerender } = render(
      <AiModelSelector variant="segmented" modes={modes} defaultValue="precise" />,
    )

    const precise = screen.getByRole('radio', { name: /Precise/i })
    const creative = screen.getByRole('radio', { name: /Creative/i })
    precise.focus()
    await user.keyboard('{ArrowRight}')
    expect(creative).toHaveFocus()

    await expectNoA11yViolations(container)

    rerender(
      <AiModelSelector variant="compact" modes={modes} value="creative" onChange={vi.fn()} />,
    )
    expect(screen.getByRole('radio', { name: /Creative/i })).toHaveAttribute('aria-checked', 'true')
    await expectNoA11yViolations(container)
  })
})
