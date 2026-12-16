import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../button/button'
import { ButtonLink } from '../button/button-link'
import { ButtonLayout } from './button-layout'

const meta = {
  title: 'Components/Actions/ButtonLayout',
  component: ButtonLayout,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Groups actions while keeping the primary button prominent. On mobile, buttons stack at full width; from `sm` upwards they lay out inline.',
      },
    },
  },
} satisfies Meta<typeof ButtonLayout>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    primary: <Button>Save changes</Button>,
    secondary: <Button variant="secondary">Cancel</Button>,
    link: (
      <ButtonLink href="#help" variant="link">
        Need help?
      </ButtonLink>
    ),
  },
}
export const PrimaryOnly: Story = {
  args: { primary: <Button>Confirm</Button> },
}
