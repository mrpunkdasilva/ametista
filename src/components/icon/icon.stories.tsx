import type { Meta, StoryObj } from '@storybook/react-vite'
import { useMemo, useState } from 'react'
import { Grid, Heading, Inline, Stack, Text } from '../../primitives'
import { Badge } from '../badge'
import { Button } from '../button'
import { Card, CardContent } from '../card'
import { CopyButton } from '../copy-button'
import { Input } from '../input'
import { Select } from '../select'
import {
  AmetistaMarkIcon,
  ametistaIconCatalog,
  JusticeScaleIcon,
  PixIcon,
  PrescriptionIcon,
  SearchIcon,
  WhatsAppIcon,
  type AmetistaIconCategory,
} from './ametista-icons'
import { Icon, type IconProps } from './icon'

const meta = {
  title: 'Foundations/Icons',
  component: Icon,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          '265 custom Ametista SVG icons built with `createAmetistaIcon` on a 24x24 grid and rendered through the accessible `<Icon />` wrapper.',
      },
    },
  },
} satisfies Meta<typeof Icon>

export default meta
type Story = StoryObj<typeof meta>

const overviewSnippet = `import { Icon, PixIcon, SearchIcon, WhatsAppIcon } from '@opalacorp/ametista'

// Decorative icon (aria-hidden="true")
<Icon icon={SearchIcon} size="sm" tone="muted" />

// Semantic standalone icon (role="img" + aria-label)
<Icon icon={PixIcon} size="lg" tone="primary" label="Pix payment" />
<Icon icon={WhatsAppIcon} size="lg" tone="success" label="WhatsApp" />`

export const Overview: Story = {
  args: {
    icon: PixIcon,
    size: 'lg',
    tone: 'primary',
    label: 'Pix payment',
  },
  parameters: {
    docs: {
      source: {
        code: overviewSnippet,
      },
    },
  },
  render: (args) => (
    <Stack space={6}>
      <Stack space={3}>
        <Heading level={3}>Sizes</Heading>
        <Inline space={4} align="center">
          <Icon {...args} size="xs" />
          <Icon {...args} size="sm" />
          <Icon {...args} size="md" />
          <Icon {...args} size="lg" />
          <Icon {...args} size="xl" />
        </Inline>
      </Stack>

      <Stack space={3}>
        <Heading level={3}>Semantic Tones</Heading>
        <Inline space={4} align="center" wrap>
          <Icon icon={AmetistaMarkIcon} size="lg" tone="primary" label="Ametista" />
          <Icon icon={WhatsAppIcon} size="lg" tone="success" label="WhatsApp" />
          <Icon icon={PrescriptionIcon} size="lg" tone="warning" label="Prescription" />
          <Icon icon={JusticeScaleIcon} size="lg" tone="danger" label="Legal" />
          <Icon icon={SearchIcon} size="lg" tone="muted" label="Search" />
        </Inline>
      </Stack>

      <Card variant="outlined">
        <CardContent>
          <Stack space={3}>
            <Stack direction="row" justify="between" align="center">
              <Heading level={4}>Code Example</Heading>
              <CopyButton value={overviewSnippet} label="Copy usage example" />
            </Stack>
            <pre className="overflow-x-auto rounded-am-md bg-am-surface-muted p-4 font-mono text-xs leading-5 text-am-foreground">
              <code>{overviewSnippet}</code>
            </pre>
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  ),
}

function AmetistaGalleryDemo() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<'All' | AmetistaIconCategory>('All')
  const [tone, setTone] = useState<NonNullable<IconProps['tone']>>('primary')
  const [size, setSize] = useState<NonNullable<IconProps['size']>>('lg')
  const [selectedName, setSelectedName] = useState('PixIcon')

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return ametistaIconCatalog.filter((item) => {
      const matchesCategory = category === 'All' || item.category === category
      if (!matchesCategory) return false
      if (!normalized) return true
      return (
        item.name.toLowerCase().includes(normalized) ||
        item.category.toLowerCase().includes(normalized)
      )
    })
  }, [category, query])

  const selectedEntry = useMemo(
    () => ametistaIconCatalog.find((item) => item.name === selectedName) ?? ametistaIconCatalog[0],
    [selectedName],
  )

  const selectedSnippet = `import { Icon, ${selectedEntry.name} } from '@opalacorp/ametista'\n\n<Icon icon={${selectedEntry.name}} size="${size}" tone="${tone}" />`

  return (
    <Stack space={6}>
      <Inline space={4} align="end" wrap>
        <Input
          label="Search icons"
          placeholder="Search Pix, Lash, Helmet..."
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <Select
          label="Category"
          value={category}
          onValueChange={(value) => setCategory(value as 'All' | AmetistaIconCategory)}
          options={[
            { label: 'All (265)', value: 'All' },
            { label: 'Core UI (49)', value: 'Core UI' },
            { label: 'Core Controls (54)', value: 'Core Controls' },
            { label: 'Commerce & Payments (22)', value: 'Commerce & Payments' },
            { label: 'Media & Files (37)', value: 'Media & Files' },
            { label: 'Communication & Time (24)', value: 'Communication & Time' },
            { label: 'Domains (32)', value: 'Domains' },
            { label: 'Data & Niches (29)', value: 'Data & Niches' },
            { label: 'AI & Agents (18)', value: 'AI & Agents' },
          ]}
        />
        <Select
          label="Size"
          value={size}
          onValueChange={(value) => setSize(value as NonNullable<IconProps['size']>)}
          options={[
            { label: 'xs', value: 'xs' },
            { label: 'sm', value: 'sm' },
            { label: 'md', value: 'md' },
            { label: 'lg', value: 'lg' },
            { label: 'xl', value: 'xl' },
          ]}
        />
        <Select
          label="Tone"
          value={tone}
          onValueChange={(value) => setTone(value as NonNullable<IconProps['tone']>)}
          options={[
            { label: 'primary', value: 'primary' },
            { label: 'default', value: 'default' },
            { label: 'muted', value: 'muted' },
            { label: 'success', value: 'success' },
            { label: 'warning', value: 'warning' },
            { label: 'danger', value: 'danger' },
          ]}
        />
      </Inline>

      <Text variant="body-small" color="muted">
        Showing {filtered.length} of {ametistaIconCatalog.length} Ametista icons
      </Text>

      <Card variant="outlined">
        <CardContent>
          <Stack space={3}>
            <Stack direction="row" justify="between" align="center">
              <Inline space={2} align="center">
                <Icon icon={selectedEntry.icon} size="md" tone={tone} />
                <Heading level={4}>{selectedEntry.name} — Code Example</Heading>
              </Inline>
              <CopyButton value={selectedSnippet} label={`Copy ${selectedEntry.name} snippet`} />
            </Stack>
            <pre className="overflow-x-auto rounded-am-md bg-am-surface-muted p-4 font-mono text-xs leading-5 text-am-foreground">
              <code>{selectedSnippet}</code>
            </pre>
          </Stack>
        </CardContent>
      </Card>

      <Grid columns={{ mobile: 1, tablet: 2, desktop: 4 }} space={4}>
        {filtered.map((entry) => {
          const isSelected = entry.name === selectedEntry.name
          const jsxLine = `<Icon icon={${entry.name}} size="${size}" tone="${tone}" />`
          return (
            <Card key={entry.name} variant={isSelected ? 'elevated' : 'outlined'}>
              <CardContent>
                <Stack space={3} align="center">
                  <Stack direction="row" justify="between" className="w-full" align="center">
                    <Badge tone="primary">{entry.category}</Badge>
                    <CopyButton value={jsxLine} label={`Copy ${entry.name} JSX`} />
                  </Stack>
                  <Icon icon={entry.icon} size={size} tone={tone} />
                  <Text variant="body-small" className="font-semibold">
                    {entry.name}
                  </Text>
                  <Button
                    variant={isSelected ? 'primary' : 'tertiary'}
                    size="sm"
                    onClick={() => setSelectedName(entry.name)}
                  >
                    {isSelected ? 'Selected' : 'View code'}
                  </Button>
                </Stack>
              </CardContent>
            </Card>
          )
        })}
      </Grid>
    </Stack>
  )
}

export const Gallery: Story = {
  args: {
    icon: AmetistaMarkIcon,
  },
  render: () => <AmetistaGalleryDemo />,
}
