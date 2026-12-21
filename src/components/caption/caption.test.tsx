import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { Caption } from './caption'

describe('Caption', () => {
  it('renders a semantic figcaption inside a figure with label and source, passing axe-core', async () => {
    const { container } = render(
      <figure>
        <div
          role="img"
          aria-label="Quarterly revenue bar chart"
          className="h-24 w-full rounded-am-md bg-am-surface-muted"
        />
        <Caption label="Figure 1:" source="Internal telemetry 2026">
          Quarterly conversion growth across desktop and mobile channels.
        </Caption>
      </figure>,
    )

    const figure = screen.getByRole('figure')
    expect(figure).toBeInTheDocument()
    expect(screen.getByText('Figure 1:')).toBeInTheDocument()
    expect(
      screen.getByText('Quarterly conversion growth across desktop and mobile channels.'),
    ).toBeInTheDocument()
    expect(screen.getByText('(Internal telemetry 2026)')).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('works as a semantic table caption with top/bottom placement and srOnly mode', async () => {
    const { container, rerender } = render(
      <table>
        <Caption as="caption" placement="top" label="Table 1:">
          Active team seats per plan
        </Caption>
        <thead>
          <tr>
            <th scope="col">Plan</th>
            <th scope="col">Seats</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Pro</td>
            <td>12</td>
          </tr>
        </tbody>
      </table>,
    )

    const table = screen.getByRole('table', { name: /Active team seats per plan/i })
    expect(table).toBeInTheDocument()
    expect(table.querySelector('caption')).toHaveClass('caption-top')
    await expectNoA11yViolations(container)

    rerender(
      <table>
        <Caption as="caption" srOnly>
          Hidden screen-reader table summary
        </Caption>
        <thead>
          <tr>
            <th scope="col">Plan</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Starter</td>
          </tr>
        </tbody>
      </table>,
    )

    const srTable = screen.getByRole('table', { name: 'Hidden screen-reader table summary' })
    expect(srTable.querySelector('caption')).toHaveClass('sr-only')
    await expectNoA11yViolations(container)
  })

  it('supports p and span elements for aria-describedby media helpers', async () => {
    const { container } = render(
      <div>
        <div role="region" aria-label="Telemetry panel" aria-describedby="panel-caption">
          Panel content
        </div>
        <Caption as="p" id="panel-caption" align="center" size="md" tone="default">
          Updated every 5 minutes in UTC.
        </Caption>
      </div>,
    )

    const caption = screen.getByText('Updated every 5 minutes in UTC.').closest('p')
    expect(caption).toHaveAttribute('id', 'panel-caption')
    expect(caption).toHaveClass('text-center', 'text-sm', 'text-am-foreground')

    await expectNoA11yViolations(container)
  })
})
