import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { QrDisplay } from './qr-display'

describe('QrDisplay', () => {
  const samplePayload = 'https://opala.example/pay/ord-2026-991'

  it('renders accessible QR SVG, fallback code text, and passes axe-core checks', async () => {
    const { container } = render(
      <QrDisplay
        value={samplePayload}
        title="Scan to authenticate"
        description="Use your authenticator app or copy the fallback key."
        expiresInLabel="Expires in 04:30"
      />,
    )

    expect(screen.getByRole('region', { name: 'Scan to authenticate' })).toBeInTheDocument()
    expect(
      screen.getByRole('img', { name: 'QR code for Scan to authenticate' }),
    ).toBeInTheDocument()
    expect(screen.getByText(samplePayload)).toBeInTheDocument()
    expect(screen.getByText('Expires in 04:30')).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('copies fallback text to clipboard and updates live status announcement', async () => {
    const user = userEvent.setup()
    const onCopy = vi.fn()
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    })

    render(<QrDisplay value={samplePayload} title="Payment QR" onCopy={onCopy} />)

    const copyBtn = screen.getByRole('button', { name: 'Copy code' })
    await user.click(copyBtn)

    expect(writeText).toHaveBeenCalledWith(samplePayload)
    expect(onCopy).toHaveBeenCalledWith(samplePayload)
    expect(screen.getByRole('button', { name: 'Copied' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Copied: Fallback code')
  })

  it('supports expired state with refresh action and loading skeleton state', async () => {
    const user = userEvent.setup()
    const onRefresh = vi.fn()

    const { container, rerender } = render(
      <QrDisplay
        value={samplePayload}
        title="Pix payment"
        status="expired"
        onRefresh={onRefresh}
      />,
    )

    expect(screen.getByText('Expired code')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Copy code' })).toBeDisabled()

    await user.click(screen.getByRole('button', { name: 'Generate new code' }))
    expect(onRefresh).toHaveBeenCalledTimes(1)
    await expectNoA11yViolations(container)

    rerender(<QrDisplay value={samplePayload} title="Pix payment" status="loading" />)
    expect(screen.queryByText(samplePayload)).not.toBeInTheDocument()
    await expectNoA11yViolations(container)
  })
})
