import type { Meta, StoryObj } from '@storybook/react-vite'
import { CalendarIcon, GlobeIcon, LockIcon, MailIcon, PhoneIcon, SearchIcon } from '../icon'
import { Input } from './input'

const meta = {
  title: 'Components/Forms/Input',
  component: Input,
  tags: ['autodocs'],
  args: { label: 'Email', placeholder: 'you@company.com', type: 'email' },
  parameters: {
    docs: {
      description: {
        component:
          'Styled input field with comfortable inner padding, variants (`default`, `filled`), sizes (`sm`, `md`, `lg`), prefix/suffix, and full support for native HTML5 input types.',
      },
    },
  },
} satisfies Meta<typeof Input>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const VariantsAndSizes: Story = {
  render: () => (
    <div className="flex max-w-md flex-col gap-4">
      <Input label="Small size (sm)" size="sm" placeholder="Compact text" />
      <Input label="Default size (md)" size="md" placeholder="Standard text" />
      <Input label="Large size (lg)" size="lg" placeholder="Featured text" />
      <Input
        label="Filled variant (filled)"
        variant="filled"
        placeholder="Soft surface"
      />
    </div>
  ),
}

export const Required: Story = {
  args: { required: true, hint: 'We use this email for confirmation.' },
}

export const WithError: Story = {
  args: { defaultValue: 'invalid-email', error: 'Enter a valid email address.' },
}

export const WithPrefixAndSuffix: Story = {
  render: () => (
    <div className="flex max-w-md flex-col gap-4">
      <Input
        label="Email"
        type="email"
        placeholder="you@company.com"
        prefix={<MailIcon aria-hidden="true" className="size-4" />}
      />
      <Input
        label="Search catalog"
        type="search"
        placeholder="Type the product name..."
        prefix={<SearchIcon aria-hidden="true" className="size-4" />}
      />
      <Input
        label="Unit price"
        type="number"
        placeholder="0.00"
        prefix={<span className="text-xs font-semibold">$</span>}
        suffix={<span className="text-xs">USD</span>}
      />
    </div>
  ),
}

export const AllHtmlTypes: Story = {
  render: () => (
    <div className="grid max-w-4xl gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <Input label="Text (text)" type="text" placeholder="Full name" />
      <Input
        label="Email (email)"
        type="email"
        placeholder="contact@opala.com"
        prefix={<MailIcon aria-hidden="true" className="size-4" />}
      />
      <Input
        label="Password (password)"
        type="password"
        defaultValue="secret123"
        prefix={<LockIcon aria-hidden="true" className="size-4" />}
      />
      <Input label="Number (number)" type="number" min={0} max={100} defaultValue={12} />
      <Input
        label="Phone (tel)"
        type="tel"
        placeholder="(555) 123-4567"
        prefix={<PhoneIcon aria-hidden="true" className="size-4" />}
      />
      <Input
        label="URL (url)"
        type="url"
        placeholder="https://opala.com"
        prefix={<GlobeIcon aria-hidden="true" className="size-4" />}
      />
      <Input
        label="Search (search)"
        type="search"
        placeholder="Search..."
        prefix={<SearchIcon aria-hidden="true" className="size-4" />}
      />
      <Input
        label="Date (date)"
        type="date"
        prefix={<CalendarIcon aria-hidden="true" className="size-4" />}
      />
      <Input label="Time (time)" type="time" />
      <Input label="Date & time (datetime-local)" type="datetime-local" />
      <Input label="Month (month)" type="month" />
      <Input label="Week (week)" type="week" />
      <Input label="File (file)" type="file" />
      <Input label="Color (color)" type="color" defaultValue="#6d28d9" />
      <Input label="Range (range)" type="range" min={0} max={100} defaultValue={65} />
    </div>
  ),
}

export const Disabled: Story = { args: { disabled: true, defaultValue: 'Locked field' } }
