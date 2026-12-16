import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../components/button/button'
import { Badge } from '../components/badge/badge'
import { ThemeProvider } from './ThemeProvider'
import { skinLabels, skins } from './skins'

const meta = {
  title: 'Foundation/Theme & Skins',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'CSS tokens switched via `data-skin`. Use the Storybook "Skin" toolbar to toggle any story, including high contrast.',
      },
    },
  },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const AllSkins: Story = {
  render: () => (
    <div className="grid w-full gap-4 p-4 lg:grid-cols-3">
      {skins.map((skin) => (
        <ThemeProvider key={skin} skin={skin} className="rounded-am-lg border border-am-border p-4">
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <strong>{skinLabels[skin]}</strong>
              <Badge tone="primary">{skin}</Badge>
            </div>
            <p className="text-sm text-am-muted">Secondary text with validated contrast.</p>
            <Button>Continue</Button>
          </div>
        </ThemeProvider>
      ))}
    </div>
  ),
}

export const CompactDensity: Story = {
  render: () => (
    <ThemeProvider density="compact" className="flex w-full flex-wrap items-center gap-3 p-6">
      <Button>Compact</Button>
      <Button variant="secondary">Secondary</Button>
    </ThemeProvider>
  ),
}
