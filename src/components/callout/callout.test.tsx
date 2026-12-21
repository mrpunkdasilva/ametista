import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { SparklesIcon } from '../icon'
import { expectNoA11yViolations } from '../../tests/a11y'
import { Callout } from './callout'

describe('Callout', () => {
  it('renders as a labeled aside landmark when title is provided and passes axe-core', async () => {
    const { container } = render(
      <Callout tone="info" title="Design principle">
        Use semantic tokens so surfaces adapt automatically across all skins.
      </Callout>,
    )

    const landmark = screen.getByRole('complementary', { name: 'Design principle' })
    expect(landmark).toBeInTheDocument()
    expect(
      screen.getByText('Use semantic tokens so surfaces adapt automatically across all skins.'),
    ).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('supports all semantic tones and visual variants cleanly', async () => {
    const { container } = render(
      <div className="flex flex-col gap-3">
        <Callout tone="neutral" variant="soft" title="Note">
          Neutral editorial note.
        </Callout>
        <Callout tone="success" variant="accent" title="Best practice">
          Verified contrast across themes.
        </Callout>
        <Callout tone="warning" variant="outline" title="Migration notice">
          Deprecated tokens will be removed in v2.
        </Callout>
        <Callout tone="danger" variant="soft">
          Do not expose secret keys in client bundles.
        </Callout>
      </div>,
    )

    expect(screen.getByRole('complementary', { name: 'Caution' })).toBeInTheDocument()
    await expectNoA11yViolations(container)
  })

  it('renders custom icon, hides icon when icon=false, and renders action slot', async () => {
    const { container, rerender } = render(
      <Callout
        tone="info"
        icon={<SparklesIcon data-testid="custom-icon" aria-hidden="true" className="size-5" />}
        action={<a href="#docs">Read guide</a>}
      >
        AI suggestions are grounded in your workspace files.
      </Callout>,
    )

    expect(screen.getByTestId('custom-icon')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Read guide' })).toHaveAttribute('href', '#docs')
    await expectNoA11yViolations(container)

    rerender(
      <Callout as="div" icon={false} title="Plain note">
        Rendered without an icon or complementary landmark.
      </Callout>,
    )

    expect(screen.queryByRole('complementary')).not.toBeInTheDocument()
    expect(screen.queryByTestId('custom-icon')).not.toBeInTheDocument()
    await expectNoA11yViolations(container)
  })
})
