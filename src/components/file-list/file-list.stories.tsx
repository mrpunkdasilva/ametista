import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { FileList, type FileListItem } from './file-list'

const initialFiles: FileListItem[] = [
  {
    id: 'file-1',
    name: 'design-system-spec.pdf',
    size: 1_240_000,
    type: 'application/pdf',
    progress: 100,
    status: 'done',
  },
  {
    id: 'file-2',
    name: 'hero-banner.png',
    size: 2_480_000,
    type: 'image/png',
    progress: 58,
    status: 'uploading',
  },
  {
    id: 'file-3',
    name: 'walkthrough.mp4',
    size: 18_600_000,
    type: 'video/mp4',
    status: 'error',
    errorMessage: 'File exceeds the 10 MB upload limit.',
  },
]

const meta = {
  title: 'Components/Data Display/FileList',
  component: FileList,
  tags: ['autodocs'],
  args: {
    items: initialFiles,
  },
  parameters: {
    docs: {
      description: {
        component:
          'Accessible list of uploaded or attached files with compositor-friendly progress bars, status badges, error alerts, and remove/retry/download actions.',
      },
    },
  },
} satisfies Meta<typeof FileList>

export default meta
type Story = StoryObj<typeof meta>

function InteractiveFileListDemo() {
  const [items, setItems] = useState<FileListItem[]>(initialFiles)

  return (
    <div className="max-w-lg">
      <FileList
        items={items}
        emptyMessage="All files removed."
        onRemove={(id) => setItems((prev) => prev.filter((item) => item.id !== id))}
        onRetry={(id) =>
          setItems((prev) =>
            prev.map((item) =>
              item.id === id
                ? { ...item, status: 'uploading', progress: 45, errorMessage: undefined }
                : item,
            ),
          )
        }
        onDownload={() => {}}
      />
    </div>
  )
}

export const Default: Story = {
  render: () => <InteractiveFileListDemo />,
}

export const Compact: Story = {
  args: {
    compact: true,
    items: initialFiles.slice(0, 2),
  },
}
