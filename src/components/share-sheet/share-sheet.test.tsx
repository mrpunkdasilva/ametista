import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { MessageIcon } from '../icon'
import { expectNoA11yViolations } from '../../tests/a11y'
import { ShareSheet } from './share-sheet'

describe('ShareSheet', () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('renders the share URL, default channels, and passes axe-core', async () => {
    const { container } = render(
      <ShareSheet
        url="https://ametista.opala.dev/docs/buttons"
        title="Share component"
        description="Send this link to your team or copy it directly."
      />,
    )

    expect(screen.getByRole('heading', { name: 'Share component' })).toBeInTheDocument()
    const input = screen.getByLabelText('Shareable link')
    expect(input).toHaveValue('https://ametista.opala.dev/docs/buttons')
    expect(input).toHaveAttribute('readonly')

    expect(screen.getByRole('link', { name: 'Email' })).toHaveAttribute(
      'href',
      expect.stringContaining('mailto:'),
    )
    expect(screen.getByRole('link', { name: 'WhatsApp' })).toHaveAttribute('target', '_blank')

    await expectNoA11yViolations(container)
  })

  it('copies the URL to clipboard, announces status, and resets after resetDelay', async () => {
    vi.useFakeTimers()
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    })
    const onCopy = vi.fn()

    render(<ShareSheet url="https://ametista.opala.dev/tokens" onCopy={onCopy} resetDelay={1500} />)

    const copyButton = screen.getByRole('button', { name: 'Copy link' })
    await act(async () => {
      fireEvent.click(copyButton)
    })

    expect(writeText).toHaveBeenCalledWith('https://ametista.opala.dev/tokens')
    expect(onCopy).toHaveBeenCalledWith('https://ametista.opala.dev/tokens')
    expect(screen.getByRole('button', { name: 'Copied' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Link copied to clipboard.')

    act(() => {
      vi.advanceTimersByTime(1500)
    })

    expect(screen.getByRole('button', { name: 'Copy link' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('')
  })

  it('supports custom button/link channels and native share callback', async () => {
    const user = userEvent.setup()
    const onCustomClick = vi.fn()
    const onChannelClick = vi.fn()
    const onNativeShare = vi.fn().mockResolvedValue(undefined)

    render(
      <ShareSheet
        url="https://ametista.opala.dev/release"
        title="Release notes"
        shareText="Check out the latest release:"
        showNativeShare
        onNativeShare={onNativeShare}
        onChannelClick={onChannelClick}
        channels={[
          {
            id: 'slack',
            label: 'Post to team chat',
            icon: <MessageIcon aria-hidden="true" className="size-4" />,
            onClick: onCustomClick,
          },
        ]}
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Post to team chat' }))
    expect(onCustomClick).toHaveBeenCalledTimes(1)
    expect(onChannelClick).toHaveBeenCalledWith(expect.objectContaining({ id: 'slack' }))

    await user.click(screen.getByRole('button', { name: 'More sharing options' }))
    expect(onNativeShare).toHaveBeenCalledWith({
      url: 'https://ametista.opala.dev/release',
      title: 'Release notes',
      text: 'Check out the latest release:',
    })
  })
})
