import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { Dropzone } from './dropzone'

describe('Dropzone', () => {
  it('renders an accessible keyboard button and hidden labeled file input passing axe-core', async () => {
    const { container } = render(
      <Dropzone
        label="Project attachments"
        title="Drop files here or press Enter to browse"
        description="PNG, JPG, or PDF up to 5 MB"
      />,
    )

    expect(
      screen.getByRole('button', { name: 'Drop files here or press Enter to browse' }),
    ).toBeInTheDocument()
    expect(screen.getByLabelText('Project attachments')).toHaveAttribute('type', 'file')

    await expectNoA11yViolations(container)
  })

  it('triggers the native file picker when activated via keyboard Enter or Space', async () => {
    const user = userEvent.setup()

    render(<Dropzone label="Attachments" />)

    const input = screen.getByLabelText('Attachments') as HTMLInputElement
    const clickSpy = vi.spyOn(input, 'click')

    const button = screen.getByRole('button', {
      name: 'Drop files here or press Enter to browse',
    })
    button.focus()
    expect(button).toHaveFocus()

    await user.keyboard('{Enter}')
    expect(clickSpy).toHaveBeenCalledTimes(1)

    await user.keyboard(' ')
    expect(clickSpy).toHaveBeenCalledTimes(2)
  })

  it('accepts dropped files via drag-and-drop and updates status announcement', () => {
    const onFilesDrop = vi.fn()
    render(<Dropzone label="Documents" onFilesDrop={onFilesDrop} />)

    const button = screen.getByRole('button')
    const file = new File(['hello'], 'brief.pdf', { type: 'application/pdf' })

    fireEvent.dragEnter(button, { dataTransfer: { files: [file] } })
    expect(button).toHaveAttribute('data-dragging', 'true')

    fireEvent.drop(button, { dataTransfer: { files: [file] } })
    expect(button).toHaveAttribute('data-dragging', 'false')

    expect(onFilesDrop).toHaveBeenCalledWith([file])
    expect(screen.getByRole('status')).toHaveTextContent('1 file selected.')
  })

  it('rejects invalid file types and oversized files with an accessible alert', async () => {
    const user = userEvent.setup()
    const onFilesDrop = vi.fn()
    const onReject = vi.fn()

    const { container } = render(
      <Dropzone
        label="Images only"
        accept="image/*"
        maxSizeBytes={100}
        onFilesDrop={onFilesDrop}
        onReject={onReject}
      />,
    )

    const input = screen.getByLabelText('Images only') as HTMLInputElement
    const badType = new File(['text'], 'notes.txt', { type: 'text/plain' })
    const tooLarge = new File(['x'.repeat(200)], 'photo.png', { type: 'image/png' })

    fireEvent.drop(screen.getByRole('button'), {
      dataTransfer: { files: [badType, tooLarge] },
    })

    expect(onFilesDrop).not.toHaveBeenCalled()
    expect(onReject).toHaveBeenCalledTimes(1)
    expect(onReject.mock.calls[0][0]).toHaveLength(2)

    const alert = screen.getByRole('alert')
    expect(alert).toHaveTextContent('notes.txt: file type is not accepted.')
    expect(alert).toHaveTextContent('photo.png: exceeds maximum size of 100 B.')

    await user.upload(input, new File(['ok'], 'small.png', { type: 'image/png' }))
    expect(onFilesDrop).toHaveBeenCalledTimes(1)

    await expectNoA11yViolations(container)
  })
})
