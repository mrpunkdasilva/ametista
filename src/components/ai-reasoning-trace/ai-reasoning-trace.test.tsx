import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { AiReasoningTrace, type AiReasoningStep } from './ai-reasoning-trace'

const sampleSteps: AiReasoningStep[] = [
  {
    id: 'search',
    title: 'Reviewed workspace documents',
    description: 'Checked 3 recent policy files for matching clauses.',
    status: 'complete',
    durationLabel: '0.8 s',
  },
  {
    id: 'synthesize',
    title: 'Drafting structured summary',
    description: 'Comparing effective dates across sections.',
    status: 'active',
  },
]

describe('AiReasoningTrace', () => {
  it('renders collapsed by default with accessible disclosure attributes and passes axe-core', async () => {
    const { container } = render(
      <AiReasoningTrace steps={sampleSteps} status="thinking" durationLabel="1.4 s" />,
    )

    const trigger = screen.getByRole('button', { name: /How this answer was prepared/i })
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    const panelId = trigger.getAttribute('aria-controls')
    expect(panelId).toBeTruthy()
    expect(document.getElementById(panelId!)).not.toBeVisible()

    await expectNoA11yViolations(container)
  })

  it('expands and collapses on click and exposes ordered reasoning steps', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()

    const { container } = render(
      <AiReasoningTrace steps={sampleSteps} onOpenChange={onOpenChange} />,
    )

    const trigger = screen.getByRole('button', { name: /How this answer was prepared/i })
    await user.click(trigger)

    expect(onOpenChange).toHaveBeenCalledWith(true)
    expect(trigger).toHaveAttribute('aria-expanded', 'true')

    const list = screen.getByRole('list')
    expect(list.tagName).toBe('OL')
    expect(screen.getByText('Reviewed workspace documents')).toBeVisible()
    expect(screen.getByText('Drafting structured summary')).toBeVisible()

    await expectNoA11yViolations(container)

    await user.click(trigger)
    expect(onOpenChange).toHaveBeenLastCalledWith(false)
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
  })

  it('supports controlled open state and empty step list gracefully', async () => {
    const { container } = render(<AiReasoningTrace steps={[]} open status="error" />)

    expect(screen.getByText('0 steps')).toBeInTheDocument()
    expect(screen.getByText('No steps recorded yet.')).toBeVisible()

    await expectNoA11yViolations(container)
  })
})
