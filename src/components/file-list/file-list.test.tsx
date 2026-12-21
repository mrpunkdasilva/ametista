import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { FileList, type FileListItem } from './file-list'

const sampleItems: FileListItem[] = [
  {
    id: '1',
    name: 'architecture-diagram.png',
    size: 1_536_000,
    type: 'image/png',
    progress: 64,
    status: 'uploading',
  },
  {
    id: '2',
    name: 'quarterly-report.pdf',
    size: 842_000,
    type: 'application/pdf',
    progress: 100,
    status: 'done',
  },
  {
    id: '3',
    name: 'raw-export.csv',
    size: 5_400_000,
    status: 'error',
    errorMessage: 'Upload interrupted by network timeout.',
  },
]

describe('FileList', () => {
  it('renders file metadata, progress bars, status badges, and passes axe-core checks', async () => {
    const { container } = render(
      <FileList items={sampleItems} onRemove={vi.fn()} onRetry={vi.fn()} onDownload={vi.fn()} />,
    )

    expect(screen.getByRole('list', { name: 'Attached files' })).toBeInTheDocument()
    expect(screen.getByText('architecture-diagram.png')).toBeInTheDocument()
    expect(screen.getByText('64%')).toBeInTheDocument()
    expect(screen.getByText('Uploading')).toBeInTheDocument()
    expect(screen.getByText('Uploaded')).toBeInTheDocument()
    expect(screen.getByText('Error')).toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent('Upload interrupted by network timeout.')

    const progressBars = screen.getAllByRole('progressbar')
    expect(progressBars).toHaveLength(2)
    expect(progressBars[0]).toHaveAttribute('aria-valuenow', '64')

    await expectNoA11yViolations(container)
  })

  it('triggers remove, retry, and download callbacks with the targeted item', async () => {
    const user = userEvent.setup()
    const onRemove = vi.fn()
    const onRetry = vi.fn()
    const onDownload = vi.fn()

    render(
      <FileList
        items={sampleItems}
        onRemove={onRemove}
        onRetry={onRetry}
        onDownload={onDownload}
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Remove architecture-diagram.png' }))
    expect(onRemove).toHaveBeenCalledWith('1', sampleItems[0])

    await user.click(screen.getByRole('button', { name: 'Retry raw-export.csv' }))
    expect(onRetry).toHaveBeenCalledWith('3', sampleItems[2])

    await user.click(screen.getByRole('button', { name: 'Download quarterly-report.pdf' }))
    expect(onDownload).toHaveBeenCalledWith('2', sampleItems[1])
  })

  it('renders an empty message when items are empty and emptyMessage is provided', async () => {
    const { container } = render(<FileList items={[]} emptyMessage="No files attached yet." />)

    expect(screen.getByText('No files attached yet.')).toBeInTheDocument()
    await expectNoA11yViolations(container)
  })
})
