import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Switch } from './switch'

const meta = {
  title: 'Components/Forms/Switch',
  component: Switch,
  tags: ['autodocs'],
  args: { label: 'Receive notifications', hint: 'You can disable this anytime.' },
  parameters: {
    docs: {
      description: {
        component:
          'Native checkbox with `role="switch"`, so the on/off state is announced accurately. The label wraps the control.',
      },
    },
  },
} satisfies Meta<typeof Switch>

export default meta
type Story = StoryObj<typeof meta>

export const Off: Story = {}
export const On: Story = { args: { defaultChecked: true } }
export const Disabled: Story = { args: { disabled: true } }
export const DisabledOn: Story = { args: { disabled: true, defaultChecked: true } }

function PreferencesPanelDemo() {
  const [autoSave, setAutoSave] = useState(true)
  const [citations, setCitations] = useState(true)

  return (
    <div className="flex max-w-md flex-col gap-4 rounded-am-lg border border-am-border bg-am-surface p-4">
      <Switch
        label="Auto-save"
        hint="Saves drafts on every change."
        checked={autoSave}
        onChange={(event) => setAutoSave(event.target.checked)}
      />
      <Switch
        label="Show AI sources"
        hint="Displays references used in responses."
        checked={citations}
        onChange={(event) => setCitations(event.target.checked)}
      />
      <Switch label="Daily email digest" />
      <Switch
        label="Maintenance mode"
        hint="Managed by the administrator."
        disabled
      />
    </div>
  )
}

export const PreferencesPanel: Story = {
  render: () => <PreferencesPanelDemo />,
}
