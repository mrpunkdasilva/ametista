import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { FileUpload, formatFileSize, type UploadedFileItem } from './file-upload'

describe('FileUpload', () => {
  it('aceita envio de arquivo pelo input nativo e exibe nome e tamanho formatado', async () => {
    const user = userEvent.setup()
    const handleFilesChange = vi.fn()

    render(<FileUpload label="Anexos" onFilesChange={handleFilesChange} />)

    const input = screen.getByLabelText('Anexos') as HTMLInputElement
    const file = new File(['hello world'], 'report.pdf', { type: 'application/pdf' })

    await user.upload(input, file)

    expect(screen.getByText('report.pdf')).toBeInTheDocument()
    expect(screen.getByText(formatFileSize(file.size))).toBeInTheDocument()
    expect(handleFilesChange).toHaveBeenCalledTimes(1)
    expect(handleFilesChange.mock.calls[0][0]).toHaveLength(1)
    expect(handleFilesChange.mock.calls[0][0][0].name).toBe('report.pdf')
  })

  it('rejeita arquivo que excede maxSizeBytes e exibe alerta', async () => {
    const user = userEvent.setup()
    const handleReject = vi.fn()
    const handleFilesChange = vi.fn()

    render(
      <FileUpload
        label="Comprovante"
        maxSizeBytes={100}
        onReject={handleReject}
        onFilesChange={handleFilesChange}
      />,
    )

    const input = screen.getByLabelText('Comprovante') as HTMLInputElement
    const largeFile = new File(['x'.repeat(250)], 'large.png', { type: 'image/png' })

    await user.upload(input, largeFile)

    expect(handleReject).toHaveBeenCalledTimes(1)
    expect(handleReject.mock.calls[0][0][0]).toContain('large.png')
    expect(handleFilesChange).not.toHaveBeenCalled()
    expect(screen.getByRole('alert')).toHaveTextContent('large.png')
  })

  it('remove arquivo da lista ao acionar o botão de remoção', async () => {
    const user = userEvent.setup()
    const handleFilesChange = vi.fn()
    const initialFiles: UploadedFileItem[] = [
      { id: '1', name: 'contract.pdf', size: 2048, status: 'done' },
      { id: '2', name: 'invoice.pdf', size: 1024, status: 'idle' },
    ]

    render(
      <FileUpload
        label="Documentos"
        multiple
        defaultFiles={initialFiles}
        onFilesChange={handleFilesChange}
      />,
    )

    expect(screen.getByText('contract.pdf')).toBeInTheDocument()
    expect(screen.getByText('invoice.pdf')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Remove contract.pdf' }))

    expect(screen.queryByText('contract.pdf')).not.toBeInTheDocument()
    expect(screen.getByText('invoice.pdf')).toBeInTheDocument()
    expect(handleFilesChange).toHaveBeenCalledWith([
      { id: '2', name: 'invoice.pdf', size: 1024, status: 'idle' },
    ])
  })

  it('exibe barra de progresso e status dos itens enviados', () => {
    const items: UploadedFileItem[] = [
      { id: '1', name: 'presentation.pptx', size: 512000, progress: 65, status: 'uploading' },
      { id: '2', name: 'summary.pdf', size: 128000, progress: 100, status: 'done' },
    ]

    render(<FileUpload label="Arquivos do projeto" multiple defaultFiles={items} />)

    const progressBars = screen.getAllByRole('progressbar')
    expect(progressBars).toHaveLength(2)
    expect(progressBars[0]).toHaveAttribute('aria-valuenow', '65')
    expect(progressBars[1]).toHaveAttribute('aria-valuenow', '100')
    expect(screen.getByText('65%')).toBeInTheDocument()
    expect(screen.getByText('Uploading')).toBeInTheDocument()
    expect(screen.getByText('Uploaded')).toBeInTheDocument()
  })

  it('não possui violações de acessibilidade', async () => {
    const items: UploadedFileItem[] = [
      { id: '1', name: 'avatar.png', size: 4096, progress: 40, status: 'uploading' },
      { id: '2', name: 'notes.txt', size: 512, status: 'done' },
    ]

    const { container } = render(
      <FileUpload
        label="Upload de arquivos"
        hint="PNG, JPG ou PDF até 5 MB"
        multiple
        defaultFiles={items}
      />,
    )

    await expectNoA11yViolations(container)
  })
})
