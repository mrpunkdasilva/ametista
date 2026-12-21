import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Button } from '../button/button'
import { ErrorBoundaryFallback } from './error-boundary-fallback'

const meta = {
  title: 'Components/Feedback/ErrorBoundaryFallback',
  component: ErrorBoundaryFallback,
  tags: ['autodocs'],
  args: {
    title: 'Unable to load analytics',
    description:
      'Something interrupted this panel while loading your metrics. Try reloading or return to the overview.',
    error: new Error('TypeError: Cannot read properties of undefined (reading "series")'),
    resetErrorBoundary: fn(),
    variant: 'card',
  },
  parameters: {
    docs: {
      description: {
        component:
          'Accessible recovery UI for unexpected component errors. Uses `role="alert"`, one-click retry, and optional progressive disclosure for technical details.',
      },
    },
  },
} satisfies Meta<typeof ErrorBoundaryFallback>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    secondaryAction: <Button variant="tertiary">Back to overview</Button>,
  },
}

export const WithTechnicalDetails: Story = {
  args: {
    showDetails: true,
  },
}

export const Inline: Story = {
  args: {
    variant: 'inline',
    title: 'Widget unavailable',
    description: 'Try reloading this card.',
  },
}

export const PageLevel: Story = {
  args: {
    variant: 'page',
    headingLevel: 1,
    secondaryAction: <Button variant="secondary">Return to dashboard</Button>,
  },
}
