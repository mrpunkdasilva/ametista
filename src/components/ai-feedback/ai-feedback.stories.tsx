import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { AiFeedback } from './ai-feedback'

const meta: Meta<typeof AiFeedback> = {
  title: 'Solutions/AI/AiFeedback',
  component: AiFeedback,
  tags: ['autodocs'],
  args: {
    confidence: 'high',
    sourceCount: 3,
    onRate: fn(),
    onSubmit: fn(),
  },
  parameters: {
    docs: {
      description: {
        component:
          'Transparent AI trust indicator and progressive structured feedback bar. Communicates verification level in human terms without exposing raw model internals, and supports reversible thumbs up/down + constrained reason chips.',
      },
    },
  },
}

export default meta

type Story = StoryObj<typeof AiFeedback>

export const HighConfidence: Story = {}

export const ModerateConfidence: Story = {
  args: {
    confidence: 'medium',
    sourceCount: 1,
  },
}

export const LowConfidence: Story = {
  args: {
    confidence: 'low',
    sourceCount: 0,
  },
}

export const ExpandedNegativeFeedback: Story = {
  args: {
    confidence: 'medium',
    defaultValue: 'down',
  },
}
