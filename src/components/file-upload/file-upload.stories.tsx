import type { Meta, StoryObj } from '@storybook/react-vite'
import { FileUpload, type UploadedFileItem } from './file-upload'

const meta = {
  title: 'Components/Forms/FileUpload',
  component: FileUpload,
  tags: ['autodocs'],
  args: {
    label: 'Attachments',
    hint: 'Accepted formats: PNG, JPG, or PDF up to 5 MB.',
    accept: 'image/*,.pdf',
    multiple: true,
    maxSizeBytes: 5 * 1024 * 1024,
  },
  parameters: {
    docs: {
      description: {
        component:
          'Accessible drag-and-drop and file picker upload component with client-side validation, progress bars, status badges, and file list management.',
      },
    },
  },
} satisfies Meta<typeof FileUpload>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    dropzoneDescription: 'PNG, JPG or PDF up to 5 MB',
  },
}

const sampleFiles: UploadedFileItem[] = [
  {
    id: 'file-1',
    name: 'architecture-diagram.png',
    size: 1_450_000,
    progress: 68,
    status: 'uploading',
  },
  {
    id: 'file-2',
    name: 'quarterly-report.pdf',
    size: 842_000,
    progress: 100,
    status: 'done',
  },
]

export const WithProgressAndDone: Story = {
  args: {
    label: 'Project deliverables',
    defaultFiles: sampleFiles,
  },
}

export const ValidationError: Story = {
  args: {
    label: 'Identity document',
    error: 'Please upload a valid PDF document under 2 MB.',
    defaultFiles: [
      {
        id: 'file-err',
        name: 'scan-highres.tiff',
        size: 8_400_000,
        status: 'error',
        errorMessage: 'File exceeds the 2 MB size limit.',
      },
    ],
  },
}
