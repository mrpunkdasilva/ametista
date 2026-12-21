import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { KeyIcon } from '../icon'
import { KeyValueList, KeyValuePair } from './key-value-pair'

describe('KeyValuePair', () => {
  it('renders aligned label and value with optional icon and hint without a11y violations', async () => {
    const { container } = render(
      <KeyValuePair
        label="API Token"
        hint="Production read-only key"
        value="am_live_9842"
        icon={<KeyIcon className="size-3.5" />}
        monospace
        divider
      />,
    )

    expect(screen.getByText('API Token')).toBeInTheDocument()
    expect(screen.getByText('Production read-only key')).toBeInTheDocument()
    expect(screen.getByText('am_live_9842')).toBeInTheDocument()
    await expectNoA11yViolations(container)
  })

  it('renders semantic dt/dd pairs inside KeyValueList and when as="dl"', async () => {
    const { container } = render(
      <div>
        <KeyValueList divided aria-label="Order summary">
          <KeyValuePair label="Order ID" value="#ORD-2048" monospace />
          <KeyValuePair label="Status" value="Confirmed" />
        </KeyValueList>
        <KeyValuePair as="dl" label="Standalone" value="Valid DL" />
      </div>,
    )

    expect(container.querySelectorAll('dl')).toHaveLength(2)
    expect(container.querySelectorAll('dt')).toHaveLength(3)
    expect(container.querySelectorAll('dd')).toHaveLength(3)
    await expectNoA11yViolations(container)
  })

  it('copies value to clipboard and announces copied status', async () => {
    const user = userEvent.setup()
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    })

    const { container } = render(
      <KeyValuePair label="Workspace ID" value="ws_01abc" copyable copyLabel="Copy workspace ID" />,
    )

    const copyBtn = screen.getByRole('button', { name: 'Copy workspace ID: ws_01abc' })
    await user.click(copyBtn)

    expect(writeText).toHaveBeenCalledWith('ws_01abc')
    expect(screen.getByRole('status')).toHaveTextContent('Copied')
    await expectNoA11yViolations(container)
  })
})
