import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { ScrollArea } from './scroll-area'

describe('ScrollArea', () => {
  it('exposes a keyboard-focusable named region and passes axe-core', async () => {
    const { container } = render(
      <ScrollArea label="Release notes" maxHeight={200}>
        <div className="space-y-3 p-4">
          <p>Version 1.4 adds keyboard split panes.</p>
          <p>Version 1.3 introduces rich tooltips.</p>
        </div>
      </ScrollArea>,
    )

    const region = screen.getByRole('region', { name: 'Release notes' })
    expect(region).toHaveAttribute('tabindex', '0')
    expect(region).toHaveStyle({ maxHeight: '200px' })

    await expectNoA11yViolations(container)
  })

  it('supports external labelledBy and keyboard focus via Tab', async () => {
    const user = userEvent.setup()

    const { container } = render(
      <div>
        <h2 id="audit-log-heading">Audit log</h2>
        <ScrollArea labelledBy="audit-log-heading" orientation="both" scrollbarVisibility="always">
          <div className="w-[640px] p-4">
            <p>Long horizontal and vertical entry.</p>
          </div>
        </ScrollArea>
      </div>,
    )

    const region = screen.getByRole('region', { name: 'Audit log' })
    await user.tab()
    expect(region).toHaveFocus()

    await expectNoA11yViolations(container)
  })
})
