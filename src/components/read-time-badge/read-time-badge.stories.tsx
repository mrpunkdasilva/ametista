import type { Meta, StoryObj } from '@storybook/react-vite'
import { ReadTimeBadge } from './read-time-badge'

const meta: Meta<typeof ReadTimeBadge> = {
  title: 'Components/Data Display/ReadTimeBadge',
  component: ReadTimeBadge,
  tags: ['autodocs'],
  args: {
    minutes: 5,
    mode: 'reading',
    tone: 'neutral',
    appearance: 'soft',
    size: 'sm',
  },
  parameters: {
    docs: {
      description: {
        component:
          'Estimated reading or processing time badge with tabular numbers (zero CLS) and automatic estimation from text, word count, minutes, or seconds.',
      },
    },
  },
}

export default meta

type Story = StoryObj<typeof ReadTimeBadge>

export const ReadingTime: Story = {}

export const ProcessingEta: Story = {
  args: {
    mode: 'processing',
    seconds: 45,
    tone: 'primary',
  },
}

export const FromWordCount: Story = {
  args: {
    minutes: undefined,
    wordCount: 1250,
    wordsPerMinute: 200,
    appearance: 'outline',
  },
}

export const SubMinuteWithSeconds: Story = {
  args: {
    minutes: undefined,
    seconds: 30,
    showSeconds: true,
    tone: 'success',
  },
}
