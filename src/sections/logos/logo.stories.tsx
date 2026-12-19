import type { Meta, StoryObj } from '@storybook/react-vite'
import { Logo } from './logo'
import { LogoCloud } from './logo-cloud'

const meta: Meta<typeof Logo> = {
  title: 'Sections/Structure/Logo',
  component: Logo,
  tags: ['autodocs'],
  args: {
    name: 'Ametista',
    tagline: 'Design System',
  },
  parameters: {
    docs: {
      description: {
        component:
          'Brand component (`Logo`) with 6 geometric presets (`ametista`, `prism`, `orbital`, `monogram`, `spark`, `shield`), 6 layout variants, and `LogoCloud` for partners.',
      },
    },
  },
}

export default meta

type Story = StoryObj<typeof Logo>

export const Full: Story = {
  args: {
    variant: 'full',
  },
}

export const AllPresets: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-6">
      <Logo name="Ametista" preset="ametista" />
      <Logo name="Prism" preset="prism" />
      <Logo name="Orbital" preset="orbital" />
      <Logo name="Alpha" preset="monogram" />
      <Logo name="Spark" preset="spark" />
      <Logo name="Guard" preset="shield" />
    </div>
  ),
}

export const MarkOnly: Story = {
  args: {
    variant: 'mark',
    size: 'lg',
  },
}

export const Wordmark: Story = {
  args: {
    variant: 'wordmark',
    tagline: undefined,
  },
}

export const Stacked: Story = {
  args: {
    variant: 'stacked',
    size: 'lg',
  },
}

export const BadgeAndTile: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-4">
      <Logo name="Ametista" variant="badge" size="sm" />
      <Logo name="Orbital" preset="orbital" variant="tile" size="sm" tagline="Cloud" />
    </div>
  ),
}

export const PartnerCloud: StoryObj<typeof LogoCloud> = {
  render: () => (
    <LogoCloud
      title="Teams building with Ametista"
      variant="cards"
      columns={4}
      logos={[
        {
          id: '1',
          name: 'Opala',
          logo: <Logo name="Opala" preset="prism" tone="foreground" size="sm" />,
        },
        {
          id: '2',
          name: 'Ametista',
          logo: <Logo name="Ametista" preset="ametista" tone="foreground" size="sm" />,
        },
        {
          id: '3',
          name: 'Orbital',
          logo: <Logo name="Orbital" preset="orbital" tone="foreground" size="sm" />,
        },
        {
          id: '4',
          name: 'Guard',
          logo: <Logo name="Guard" preset="shield" tone="foreground" size="sm" />,
        },
      ]}
    />
  ),
}
