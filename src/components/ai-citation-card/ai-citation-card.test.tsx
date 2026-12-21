import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { AiCitationCard } from './ai-citation-card'

describe('AiCitationCard', () => {
  it('renders grounded source details, external link accessibility, and passes axe-core', async () => {
    const { container } = render(
      <AiCitationCard
        index={1}
        title="WCAG 2.2 Understanding Success Criterion 2.5.8"
        sourceName="w3.org"
        sourceType="web"
        url="https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html"
        publishedAt="Dec 2024"
        dateTime="2024-12-01"
        relevance="verified"
        excerpt="The size of the target for pointer inputs is at least 24 by 24 CSS pixels."
      />,
    )

    expect(screen.getByRole('article')).toBeInTheDocument()
    const link = screen.getByRole('link', {
      name: /WCAG 2\.2 Understanding Success Criterion 2\.5\.8/i,
    })
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noreferrer noopener')
    expect(screen.getByText('Verified source')).toBeInTheDocument()
    expect(screen.getByText('Dec 2024').tagName.toLowerCase()).toBe('time')

    await expectNoA11yViolations(container)
  })

  it('supports expandable excerpt, inspect callback, and copy quote announcement', async () => {
    const user = userEvent.setup()
    const onInspect = vi.fn()
    const onCopyQuote = vi.fn()

    render(
      <AiCitationCard
        title="Design System Token Reference"
        sourceName="Internal Handbook"
        sourceType="knowledge-base"
        relevance="high"
        excerpt="Semantic color tokens must maintain a minimum 4.5:1 contrast ratio across all light and dark skins."
        expandable
        copyable
        onInspect={onInspect}
        onCopyQuote={onCopyQuote}
      />,
    )

    const toggleBtn = screen.getByRole('button', { name: 'Show full excerpt' })
    expect(toggleBtn).toHaveAttribute('aria-expanded', 'false')

    await user.click(toggleBtn)
    expect(toggleBtn).toHaveAttribute('aria-expanded', 'true')
    expect(toggleBtn).toHaveTextContent('Show less')

    await user.click(screen.getByRole('button', { name: 'Inspect source' }))
    expect(onInspect).toHaveBeenCalledTimes(1)

    await user.click(screen.getByRole('button', { name: 'Copy quote' }))
    expect(onCopyQuote).toHaveBeenCalledWith(
      'Semantic color tokens must maintain a minimum 4.5:1 contrast ratio across all light and dark skins.',
    )
    expect(screen.getByRole('status')).toHaveTextContent('Citation excerpt copied to clipboard.')
  })
})
