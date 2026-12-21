import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { AiModelSelector, defaultAiModes } from './ai-model-selector'

const meta: Meta<typeof AiModelSelector> = {
  title: 'Solutions/AI/AiModelSelector',
  component: AiModelSelector,
  tags: ['autodocs'],
  args: {
    modes: defaultAiModes,
    defaultValue: 'balanced',
    label: 'Response style',
    showLabel: true,
    helperText: 'Adjusts how focused or exploratory the assistant is for your task.',
    onChange: fn(),
  },
  parameters: {
    docs: {
      description: {
        component:
          'Intent-oriented AI mode selector translating model behavior into human goals (Precise, Balanced, Creative, Fast) with WAI-ARIA radiogroup keyboard navigation and zero raw parameters.',
      },
    },
  },
}

export default meta

type Story = StoryObj<typeof AiModelSelector>

export const Cards: Story = {
  args: {
    variant: 'cards',
  },
}

export const Segmented: Story = {
  args: {
    variant: 'segmented',
    showLabel: false,
    helperText: undefined,
  },
}

export const Compact: Story = {
  args: {
    variant: 'compact',
    helperText: undefined,
  },
}
