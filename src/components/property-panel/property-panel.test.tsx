import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { PropertyPanel } from './property-panel'

describe('PropertyPanel', () => {
  it('renders semantic key-value items and passes axe-core checks', async () => {
    const { container } = render(
      <PropertyPanel
        title="Deployment details"
        description="Current production build metadata"
        items={[
          { label: 'Environment', value: 'Production' },
          { label: 'Commit', value: 'a4f92c1', monospace: true, copyValue: 'a4f92c1' },
          { label: 'Region', value: 'gru1 (Sao Paulo)' },
        ]}
      />,
    )

    expect(screen.getByRole('region', { name: 'Deployment details' })).toBeInTheDocument()
    expect(screen.getByText('Environment')).toBeInTheDocument()
    expect(screen.getByText('Production')).toBeInTheDocument()
    expect(screen.getByText('a4f92c1')).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('copies property values and announces feedback via status live region', async () => {
    const user = userEvent.setup()
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    })

    render(
      <PropertyPanel
        label="API metadata"
        items={[
          {
            id: 'key-id',
            label: 'Key ID',
            value: 'key_live_9821',
            copyValue: 'key_live_9821',
            monospace: true,
          },
        ]}
      />,
    )

    const copyBtn = screen.getByRole('button', { name: 'Copy: Key ID' })
    await user.click(copyBtn)

    expect(writeText).toHaveBeenCalledWith('key_live_9821')
    expect(screen.getByRole('button', { name: 'Copied: Key ID' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Copied: Key ID')
  })

  it('supports collapsible sections and renders empty state when no items exist', async () => {
    const user = userEvent.setup()

    const { container, rerender } = render(
      <PropertyPanel
        title="Model configuration"
        collapsible
        sections={[
          {
            id: 'general',
            title: 'General',
            defaultOpen: true,
            items: [{ label: 'Mode', value: 'Precise' }],
          },
          {
            id: 'limits',
            title: 'Quotas',
            defaultOpen: false,
            items: [{ label: 'Rate limit', value: '120 req/min' }],
          },
        ]}
      />,
    )

    const generalToggle = screen.getByRole('button', { name: 'General' })
    const limitsToggle = screen.getByRole('button', { name: 'Quotas' })

    expect(generalToggle).toHaveAttribute('aria-expanded', 'true')
    expect(limitsToggle).toHaveAttribute('aria-expanded', 'false')
    expect(screen.getByText('Precise')).toBeInTheDocument()
    expect(screen.queryByText('120 req/min')).not.toBeInTheDocument()

    await user.click(limitsToggle)
    expect(limitsToggle).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('120 req/min')).toBeInTheDocument()

    await expectNoA11yViolations(container)

    rerender(<PropertyPanel title="Empty panel" emptyMessage="Nothing selected." />)
    expect(screen.getByText('Nothing selected.')).toBeInTheDocument()
    await expectNoA11yViolations(container)
  })
})
