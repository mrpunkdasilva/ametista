import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../components/button/Button'
import { Badge } from '../components/badge/Badge'
import { ThemeProvider } from './ThemeProvider'
import { skinLabels, skins } from './skins'

const meta = {
  title: 'Fundação/Tema e skins',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Tokens CSS trocados por `data-skin`. Use a toolbar "Skin" do Storybook para alternar em qualquer história, incluindo alto contraste.',
      },
    },
  },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const TodosOsSkins: Story = {
  render: () => (
    <div className="grid w-full gap-4 p-4 lg:grid-cols-3">
      {skins.map((skin) => (
        <ThemeProvider key={skin} skin={skin} className="rounded-am-lg border border-am-border p-4">
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <strong>{skinLabels[skin]}</strong>
              <Badge tone="primary">{skin}</Badge>
            </div>
            <p className="text-sm text-am-muted">Texto secundário com contraste validado.</p>
            <Button>Continuar</Button>
          </div>
        </ThemeProvider>
      ))}
    </div>
  ),
}

export const DensidadeCompacta: Story = {
  render: () => (
    <ThemeProvider density="compact" className="flex w-full flex-wrap items-center gap-3 p-6">
      <Button>Compacto</Button>
      <Button variant="secondary">Secundário</Button>
    </ThemeProvider>
  ),
}
