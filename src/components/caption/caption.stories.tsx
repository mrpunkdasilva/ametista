import type { Meta, StoryObj } from '@storybook/react-vite'
import { Caption } from './caption'

const meta = {
  title: 'Components/Data Display/Caption',
  component: Caption,
  tags: ['autodocs'],
  args: {
    as: 'figcaption',
    label: 'Figure 1:',
    source: 'Design System Metrics, 2026',
    children: 'Latency distribution across interactive surfaces under 4x CPU throttling.',
  },
  argTypes: {
    as: {
      control: 'select',
      options: ['figcaption', 'caption', 'p', 'span'],
    },
    align: {
      control: 'inline-radio',
      options: ['start', 'center', 'end'],
    },
    size: {
      control: 'inline-radio',
      options: ['sm', 'md'],
    },
    tone: {
      control: 'inline-radio',
      options: ['muted', 'default'],
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          'Accessible caption helper for `<figure>`, `<table>`, charts, and media containers with optional prefix labels, source citations, and `srOnly` support.',
      },
    },
  },
} satisfies Meta<typeof Caption>

export default meta
type Story = StoryObj<typeof meta>

export const FigureCaption: Story = {
  render: (args) => (
    <figure className="m-0 max-w-md">
      <div
        role="img"
        aria-label="Placeholder chart illustration"
        className="flex h-40 w-full items-center justify-center rounded-am-lg border border-am-border bg-am-surface-muted text-sm text-am-muted"
      >
        Media / Chart Preview
      </div>
      <Caption {...args} />
    </figure>
  ),
}

export const TableCaptionTop: Story = {
  render: () => (
    <table className="w-full max-w-md border-collapse rounded-am-md border border-am-border text-left text-sm">
      <Caption as="caption" placement="top" label="Table 1:">
        Core Web Vitals thresholds (75th percentile)
      </Caption>
      <thead className="border-b border-am-border bg-am-surface-muted">
        <tr>
          <th scope="col" className="px-3 py-2">
            Metric
          </th>
          <th scope="col" className="px-3 py-2">
            Target
          </th>
        </tr>
      </thead>
      <tbody>
        <tr className="border-b border-am-border">
          <td className="px-3 py-2">LCP</td>
          <td className="px-3 py-2">&le; 2.5 s</td>
        </tr>
        <tr>
          <td className="px-3 py-2">CLS</td>
          <td className="px-3 py-2">&le; 0.10</td>
        </tr>
      </tbody>
    </table>
  ),
}

export const HelperParagraph: Story = {
  args: {
    as: 'p',
    label: undefined,
    source: undefined,
    tone: 'default',
    size: 'md',
    children: 'All figures are normalized to UTC and exclude automated health checks.',
  },
}
