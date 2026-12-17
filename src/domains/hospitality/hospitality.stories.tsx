import type { Meta, StoryObj } from '@storybook/react-vite'
import { HospitalityDomain } from './hospitality.domain'

const meta: Meta<typeof HospitalityDomain> = {
  title: 'Domains/Hospitality/HospitalityDomain',
  component: HospitalityDomain,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Complete Hospitality, Pousadas & Vacation Rental domain showcase combining search, split map+list explorer, stay pricing calculator, Brazilian Pix checkout & voucher, guest portal, and host unit board.',
      },
    },
  },
}

export default meta

type Story = StoryObj<typeof HospitalityDomain>

export const DefaultShowcase: Story = {
  args: {
    defaultTab: 'explore',
  },
}

export const HostOperationsView: Story = {
  args: {
    defaultTab: 'host',
  },
}
