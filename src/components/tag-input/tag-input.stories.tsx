import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { TagInput } from './tag-input'

const meta = {
  title: 'Components/Forms/TagInput',
  component: TagInput,
  tags: ['autodocs'],
  args: {
    label: 'Keywords',
    defaultTags: ['React', 'Accessibility'],
    placeholder: 'Type and press Enter...',
    hint: 'Press Enter to add or Backspace to remove the last tag.',
  },
  argTypes: {
    maxTags: { control: { type: 'number', min: 1, max: 10 } },
    disabled: { control: 'boolean' },
  },
  parameters: {
    docs: {
      description: {
        component:
          'Input field for multiple tags. Allows adding by pressing Enter and removing with Backspace or the individual remove button.',
      },
    },
  },
} satisfies Meta<typeof TagInput>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithLimit: Story = {
  args: {
    maxTags: 3,
    defaultTags: ['Design System', 'UI'],
    hint: 'Maximum of 3 tags.',
  },
}

function ControlledTagInput(args: React.ComponentProps<typeof TagInput>) {
  const [tags, setTags] = useState<string[]>(['TypeScript', 'Tailwind'])
  return <TagInput {...args} tags={tags} onChange={setTags} />
}

export const Controlled: Story = {
  render: (args) => <ControlledTagInput {...args} />,
}
