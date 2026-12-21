import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { AiPromptComposer } from './ai-prompt-composer'

describe('AiPromptComposer', () => {
  it('renders an accessible multi-line composer and passes axe-core checks', async () => {
    const { container } = render(
      <AiPromptComposer label="Ask the assistant" maxLength={500} showCount onSubmit={vi.fn()} />,
    )

    const textbox = screen.getByRole('textbox', { name: 'Ask the assistant' })
    expect(textbox).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Send' })).toBeDisabled()
    expect(screen.getByText('0 / 500')).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('submits on Enter, supports Shift+Enter for newlines, and clears uncontrolled input', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()

    render(<AiPromptComposer label="Prompt" onSubmit={onSubmit} />)

    const textbox = screen.getByRole('textbox', { name: 'Prompt' })
    await user.type(textbox, 'Line one{Shift>}{Enter}{/Shift}Line two')
    expect(textbox).toHaveValue('Line one\nLine two')
    expect(onSubmit).not.toHaveBeenCalled()

    await user.keyboard('{Enter}')
    expect(onSubmit).toHaveBeenCalledWith({
      prompt: 'Line one\nLine two',
      attachments: [],
    })
    expect(textbox).toHaveValue('')
  })

  it('attaches and removes files cleanly with focus restoration and polite announcements', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()

    const { container } = render(<AiPromptComposer label="Prompt" onSubmit={onSubmit} />)

    const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement
    const file = new File(['hello world'], 'briefing.pdf', { type: 'application/pdf' })
    await user.upload(fileInput, file)

    expect(screen.getByRole('list', { name: 'Attached files' })).toBeInTheDocument()
    expect(screen.getByText('briefing.pdf')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Attached briefing.pdf.')

    await expectNoA11yViolations(container)

    const removeBtn = screen.getByRole('button', { name: 'Remove briefing.pdf' })
    await user.click(removeBtn)

    expect(screen.queryByText('briefing.pdf')).not.toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Prompt' })).toHaveFocus()
    expect(screen.getByRole('status')).toHaveTextContent('Removed briefing.pdf.')
  })

  it('displays stop control during generation and error alert when invalid', async () => {
    const user = userEvent.setup()
    const onStop = vi.fn()

    const { container } = render(
      <AiPromptComposer
        label="Prompt"
        isGenerating
        onStop={onStop}
        error="Attachment exceeds the maximum limit."
        onSubmit={vi.fn()}
      />,
    )

    expect(screen.getByRole('alert')).toHaveTextContent('Attachment exceeds the maximum limit.')
    const stopBtn = screen.getByRole('button', { name: 'Stop' })
    await user.click(stopBtn)
    expect(onStop).toHaveBeenCalledTimes(1)

    await expectNoA11yViolations(container)
  })
})
