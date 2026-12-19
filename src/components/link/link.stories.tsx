import type { Meta, StoryObj } from '@storybook/react-vite'
import { ArrowRightIcon } from '../icon'
import { Link } from './link'

const meta = {
  title: 'Components/Actions/Link',
  component: Link,
  tags: ['autodocs'],
  args: {
    href: '#catalog',
    children: 'View full catalog',
  },
  parameters: {
    docs: {
      description: {
        component:
          'Inline navigation link with semantic variants, underline control, and accessible external link support.',
      },
    },
  },
} satisfies Meta<typeof Link>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Subtle: Story = { args: { variant: 'subtle', underline: 'hover' } }
export const Danger: Story = { args: { variant: 'danger', children: 'Cancel order' } }
export const External: Story = {
  args: {
    href: 'https://example.com',
    external: true,
    children: 'Open external documentation',
  },
}
export const WithIcon: Story = {
  args: {
    underline: 'hover',
    endIcon: <ArrowRightIcon aria-hidden="true" className="size-4" />,
  },
}
export const Disabled: Story = {
  args: { disabled: true },
}
