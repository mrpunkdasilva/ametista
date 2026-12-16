import type { Meta, StoryObj } from '@storybook/react-vite'
import { ButtonLink } from './button-link'

const meta = {
  title: 'Components/Actions/ButtonLink',
  component: ButtonLink,
  tags: ['autodocs'],
  args: { href: '#catalog', children: 'View catalog' },
  parameters: {
    docs: {
      description: {
        component:
          'Button that navigates via `<a>`. External links with `target="_blank"` automatically receive `rel="noreferrer noopener"`.',
      },
    },
  },
} satisfies Meta<typeof ButtonLink>

export default meta
type Story = StoryObj<typeof meta>

export const Internal: Story = {}
export const External: Story = {
  args: {
    href: 'https://base-ui.com',
    target: '_blank',
    children: 'Open documentation',
    variant: 'secondary',
  },
}
