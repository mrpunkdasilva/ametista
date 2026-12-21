import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { AiCitationCard } from './ai-citation-card'

const meta: Meta<typeof AiCitationCard> = {
  title: 'Solutions/AI/AiCitationCard',
  component: AiCitationCard,
  tags: ['autodocs'],
  args: {
    index: 1,
    title: 'WCAG 2.2 Target Size (Minimum) Specification',
    sourceName: 'w3.org',
    sourceType: 'web',
    url: 'https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html',
    publishedAt: 'Oct 2024',
    dateTime: '2024-10-05',
    relevance: 'verified',
    excerpt:
      'The size of the target for pointer inputs is at least 24 by 24 CSS pixels, except where spacing or inline exceptions apply.',
    onInspect: fn(),
    onCopyQuote: fn(),
  },
  parameters: {
    docs: {
      description: {
        component:
          'Grounded AI source citation preview card displaying human-readable verification badges, source type icons, selectable excerpts, and accessible external/audit links.',
      },
    },
  },
}

export default meta

type Story = StoryObj<typeof AiCitationCard>

export const VerifiedWebSource: Story = {
  args: {
    copyable: true,
    expandable: true,
  },
}

export const InternalKnowledgeBase: Story = {
  args: {
    index: 2,
    title: 'Ametista Token Architecture Guidelines',
    sourceName: 'Opala Engineering Docs',
    sourceType: 'knowledge-base',
    url: undefined,
    relevance: 'high',
    copyable: true,
  },
}

export const ActiveCompact: Story = {
  args: {
    index: 3,
    variant: 'compact',
    active: true,
    sourceType: 'code',
    sourceName: 'src/styles/tokens.css',
    relevance: 'supporting',
    onInspect: undefined,
  },
}
