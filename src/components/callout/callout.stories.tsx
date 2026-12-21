import type { Meta, StoryObj } from '@storybook/react-vite'
import { SparklesIcon } from '../icon'
import { Callout } from './callout'

const meta = {
  title: 'Components/Data Display/Callout',
  component: Callout,
  tags: ['autodocs'],
  args: {
    tone: 'info',
    variant: 'accent',
    title: 'Design token guidance',
    children:
      'Prefer semantic --am-* tokens over hardcoded colors so every component adapts seamlessly across light, dark, and high-contrast skins.',
  },
  argTypes: {
    tone: {
      control: 'select',
      options: ['neutral', 'info', 'success', 'warning', 'danger'],
    },
    variant: {
      control: 'inline-radio',
      options: ['accent', 'soft', 'outline'],
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          'Editorial highlight callout box for key takeaways, documentation notes, and non-intrusive guidance. Pairs color with a semantic icon and optional heading.',
      },
    },
  },
} satisfies Meta<typeof Callout>

export default meta
type Story = StoryObj<typeof meta>

export const Info: Story = {}

export const Neutral: Story = {
  args: {
    tone: 'neutral',
    title: 'Editorial note',
    children: 'Section benchmarks were collected in a controlled production-like environment.',
  },
}

export const Success: Story = {
  args: {
    tone: 'success',
    title: 'Verified pattern',
    children: 'Keyboard focus remains visible and unobstructed across all sticky regions.',
  },
}

export const Warning: Story = {
  args: {
    tone: 'warning',
    title: 'Breaking change ahead',
    children: 'Legacy spacing utilities will be deprecated in the next major release.',
  },
}

export const Danger: Story = {
  args: {
    tone: 'danger',
    title: 'Security warning',
    children: 'Never embed private API credentials inside client-rendered components.',
  },
}

export const WithCustomIconAndAction: Story = {
  args: {
    tone: 'info',
    variant: 'outline',
    title: 'AI grounding enabled',
    icon: <SparklesIcon aria-hidden="true" className="size-5" />,
    action: (
      <a
        href="#sources"
        className="text-xs font-semibold text-am-primary underline underline-offset-4 hover:text-am-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus"
      >
        Inspect cited sources
      </a>
    ),
    children: 'Responses synthesize verified design system guidelines and accessibility rules.',
  },
}
