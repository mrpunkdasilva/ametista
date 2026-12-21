import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Button } from '../button/button'
import { ResultBanner } from './result-banner'

const meta = {
  title: 'Components/Feedback/ResultBanner',
  component: ResultBanner,
  tags: ['autodocs'],
  args: {
    tone: 'success',
    title: 'Batch export completed',
    description: 'Your CSV archive is ready for download.',
    showStatusBadge: true,
    summaryItems: [
      { label: 'Exported rows', value: '1,420' },
      { label: 'Skipped', value: '0' },
      { label: 'Duration', value: '1.8s' },
    ],
    actions: (
      <>
        <Button size="sm">Download CSV</Button>
        <Button size="sm" variant="tertiary">
          View logs
        </Button>
      </>
    ),
    onDismiss: fn(),
  },
  argTypes: {
    tone: {
      control: 'inline-radio',
      options: ['success', 'error', 'warning', 'info'],
    },
    compact: { control: 'boolean' },
  },
  parameters: {
    docs: {
      description: {
        component:
          'Outcome summary banner communicating operation results with semantic status roles, optional key-value metrics, actions, and dismiss button.',
      },
    },
  },
} satisfies Meta<typeof ResultBanner>

export default meta
type Story = StoryObj<typeof meta>

export const Success: Story = {}

export const Error: Story = {
  args: {
    tone: 'error',
    title: 'Payment reconciliation failed',
    description: 'Three invoices could not be matched to a bank statement.',
    summaryItems: [
      { label: 'Matched', value: '42' },
      { label: 'Unmatched', value: '3' },
    ],
    actions: <Button size="sm">Retry failed items</Button>,
  },
}

export const Warning: Story = {
  args: {
    tone: 'warning',
    title: 'Partial import completed',
    description: 'Some rows contained deprecated currency codes and were skipped.',
    summaryItems: [
      { label: 'Imported', value: '95' },
      { label: 'Skipped', value: '5' },
    ],
  },
}

export const InfoCompact: Story = {
  args: {
    tone: 'info',
    compact: true,
    title: 'Model evaluation queued',
    description: 'Results will appear automatically when processing finishes.',
    summaryItems: undefined,
    actions: undefined,
  },
}
