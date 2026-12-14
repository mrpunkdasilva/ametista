import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Switch } from './Switch'

const meta = {
  title: 'Componentes/Formulários/Switch',
  component: Switch,
  tags: ['autodocs'],
  args: { label: 'Receber notificações', hint: 'Você pode desativar quando quiser.' },
  parameters: {
    docs: {
      description: {
        component:
          'Checkbox nativo com `role="switch"`, portanto o estado ligado/desligado é anunciado corretamente. O rótulo envolve o controle.',
      },
    },
  },
} satisfies Meta<typeof Switch>

export default meta
type Story = StoryObj<typeof meta>

export const Desligado: Story = {}
export const Ligado: Story = { args: { defaultChecked: true } }
export const Desabilitado: Story = { args: { disabled: true } }
export const DesabilitadoLigado: Story = { args: { disabled: true, defaultChecked: true } }
export const PainelDePreferencias: Story = {
  render: function SwitchGroupStory() {
    const [autoSave, setAutoSave] = useState(true)
    const [citations, setCitations] = useState(true)

    return (
      <div className="flex max-w-md flex-col gap-4 rounded-am-lg border border-am-border bg-am-surface p-4">
        <Switch
          label="Salvamento automático"
          hint="Salva rascunhos a cada alteração."
          checked={autoSave}
          onChange={(event) => setAutoSave(event.target.checked)}
        />
        <Switch
          label="Exibir fontes da IA"
          hint="Mostra referências usadas nas respostas."
          checked={citations}
          onChange={(event) => setCitations(event.target.checked)}
        />
        <Switch label="Resumo diário por e-mail" />
        <Switch
          label="Modo manutenção"
          hint="Controlado pelo administrador."
          disabled
        />
      </div>
    )
  },
}
