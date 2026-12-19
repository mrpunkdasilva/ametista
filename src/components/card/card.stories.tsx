import type { Meta, StoryObj } from '@storybook/react-vite'
import {
  CheckIcon,
  EditIcon,
  HeartIcon,
  MoreVerticalIcon,
  RefreshCwIcon,
  SparklesIcon,
  StarIcon,
} from '../icon'
import { fn } from 'storybook/test'
import { Badge } from '../badge/badge'
import { Button } from '../button/button'
import { IconButton } from '../icon-button/icon-button'
import { Link } from '../link/link'
import { Menu } from '../menu/menu'
import { Skeleton } from '../skeleton/skeleton'
import { Card, CardDescription } from './card'

const bottleImage = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" fill="none">
    <defs>
      <linearGradient id="bg1" x1="0" y1="0" x2="640" y2="360" gradientUnits="userSpaceOnUse">
        <stop stop-color="#f6f4fb"/>
        <stop offset="1" stop-color="#ede9fe"/>
      </linearGradient>
    </defs>
    <rect width="640" height="360" fill="url(#bg1)"/>
    <circle cx="320" cy="186" r="112" fill="#6d28d9" fill-opacity="0.1"/>
    <ellipse cx="320" cy="284" rx="84" ry="14" fill="#201733" fill-opacity="0.1"/>
    <rect x="256" y="102" width="128" height="174" rx="22" fill="#ffffff" stroke="#6d28d9" stroke-width="5"/>
    <rect x="284" y="72" width="72" height="34" rx="8" fill="#5b21b6"/>
    <rect x="274" y="138" width="92" height="82" rx="10" fill="#f6f4fb"/>
    <rect x="288" y="156" width="64" height="12" rx="6" fill="#6d28d9"/>
    <rect x="288" y="178" width="46" height="8" rx="4" fill="#bdb2d6"/>
    <rect x="288" y="194" width="54" height="8" rx="4" fill="#ded8ea"/>
  </svg>`,
)}`

const serumImage = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" fill="none">
    <defs>
      <linearGradient id="bg2" x1="0" y1="0" x2="400" y2="400" gradientUnits="userSpaceOnUse">
        <stop stop-color="#fff1eb"/>
        <stop offset="1" stop-color="#ffe4ec"/>
      </linearGradient>
    </defs>
    <rect width="400" height="400" fill="url(#bg2)"/>
    <circle cx="200" cy="204" r="120" fill="#be3c6b" fill-opacity="0.1"/>
    <ellipse cx="200" cy="316" rx="70" ry="12" fill="#3d2029" fill-opacity="0.12"/>
    <rect x="148" y="134" width="104" height="174" rx="20" fill="#ffffff" stroke="#be3c6b" stroke-width="5"/>
    <rect x="180" y="96" width="40" height="40" rx="8" fill="#be3c6b"/>
    <rect x="192" y="74" width="16" height="26" rx="8" fill="#8b244d"/>
    <rect x="166" y="172" width="68" height="72" rx="8" fill="#fff1eb"/>
    <circle cx="200" cy="208" r="16" fill="#be3c6b" fill-opacity="0.22"/>
  </svg>`,
)}`

const meta = {
  title: 'Components/Data Display/Card',
  component: Card,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Semantic card with layered hierarchy (`Eyebrow`, `Title`, `Description`, `MediaFrame`, `Content`, `Footer`), variants (`elevated`, `outlined`, `filled`, `interactive`), shapes (`square`, `sm`, `md`, `lg`), and patterns for product catalogs and AI workflows.',
      },
    },
  },
} satisfies Meta<typeof Card>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => (
    <Card className="w-full max-w-sm">
      <Card.Header>
        <Card.Eyebrow>Analgesic · Generic</Card.Eyebrow>
        <Card.Title>Acetaminophen 500 mg</Card.Title>
        <CardDescription>Box with 20 tablets</CardDescription>
      </Card.Header>
      <Card.Content className="flex flex-col gap-3">
        <p className="text-sm text-am-muted">
          Fast relief for pain and fever. Read the package insert before use.
        </p>
        <div className="flex items-baseline gap-2 tabular-nums">
          <span className="text-xl font-bold text-am-foreground">$12.90</span>
          <span className="text-xs text-am-muted line-through">$18.50</span>
        </div>
      </Card.Content>
      <Card.Footer>
        <Button variant="secondary" fullWidth>
          View leaflet
        </Button>
        <Button fullWidth>Add to cart</Button>
      </Card.Footer>
    </Card>
  ),
}

export const ProductCatalog: Story = {
  render: () => (
    <div className="grid gap-5 md:grid-cols-2">
      <Card variant="elevated" shape="lg" className="w-full max-w-sm">
        <Card.MediaFrame
          topLeft={
            <Badge tone="primary" appearance="solid">
              -20% today
            </Badge>
          }
          topRight={
            <IconButton
              label="Favorite product"
              variant="secondary"
              size="sm"
              className="rounded-am-full"
              icon={<HeartIcon aria-hidden="true" className="size-4" />}
              onClick={fn()}
            />
          }
        >
          <Card.Media
            src={bottleImage}
            alt="Bottle of Vitamin C 1000 mg with 60 capsules"
            width={640}
            height={360}
            aspectRatio="16/9"
          />
        </Card.MediaFrame>
        <Card.Header>
          <div className="flex items-center justify-between gap-2">
            <Card.Eyebrow>Supplements · Opala</Card.Eyebrow>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-am-foreground tabular-nums">
              <StarIcon aria-hidden="true" className="size-3.5 fill-am-warning text-am-warning" />
              4.9 (128)
            </span>
          </div>
          <Card.Title>Vitamin C 1000 mg + Zinc</Card.Title>
          <CardDescription>60 capsules · Daily use</CardDescription>
        </Card.Header>
        <Card.Content className="flex flex-col gap-3">
          <div className="flex flex-col gap-0.5 tabular-nums">
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-am-foreground">$49.90</span>
              <span className="text-xs text-am-muted line-through">$62.90</span>
            </div>
            <span className="text-xs text-am-muted">or 3x of $16.63 interest-free</span>
          </div>
        </Card.Content>
        <Card.Footer className="flex-row items-center">
          <Button fullWidth>Add to cart</Button>
          <Menu
            align="end"
            trigger={
              <IconButton
                label="More product actions"
                variant="tertiary"
                icon={<MoreVerticalIcon aria-hidden="true" className="size-4" />}
              />
            }
            items={[
              {
                id: 'ai-compare',
                label: 'Compare with AI',
                icon: <SparklesIcon aria-hidden="true" className="size-4" />,
                onSelect: fn(),
              },
              {
                id: 'details',
                label: 'View ingredients',
                onSelect: fn(),
              },
            ]}
          />
        </Card.Footer>
      </Card>

      <Card orientation="horizontal" variant="outlined" shape="md" className="w-full max-w-xl">
        <Card.MediaFrame className="sm:w-44" topLeft={<Badge tone="success">In stock</Badge>}>
          <Card.Media
            src={serumImage}
            alt="Bottle of Hydrating Facial Serum with dropper"
            width={400}
            height={400}
            aspectRatio="1/1"
            className="h-full"
          />
        </Card.MediaFrame>
        <div className="flex flex-1 flex-col">
          <Card.Header>
            <Card.Eyebrow>Dermocosmetics</Card.Eyebrow>
            <Card.Title>Hyaluronic Acid Hydrating Serum</Card.Title>
            <CardDescription>30 ml · Dry touch</CardDescription>
          </Card.Header>
          <Card.Content className="flex flex-col justify-between gap-3">
            <p className="line-clamp-2 text-sm text-am-muted">
              Deep hydration without clogging pores, ideal for day and night routines.
            </p>
            <div className="flex items-baseline gap-2 tabular-nums">
              <span className="text-xl font-bold text-am-foreground">$74.90</span>
              <span className="text-xs text-am-success">Free shipping</span>
            </div>
          </Card.Content>
          <Card.Footer>
            <Button size="sm" fullWidth>
              Buy now
            </Button>
          </Card.Footer>
        </div>
      </Card>
    </div>
  ),
}

export const AiCards: Story = {
  render: () => (
    <div className="grid gap-5 md:grid-cols-2">
      <Card variant="outlined" shape="lg" className="w-full max-w-md">
        <Card.Header>
          <div className="flex items-center justify-between gap-2">
            <Badge tone="primary">
              <SparklesIcon aria-hidden="true" className="size-3.5" />
              Verified summary
            </Badge>
            <span className="text-xs text-am-muted">2 sources cited</span>
          </div>
          <Card.Title as="h2">Restock recommendation</Card.Title>
          <CardDescription>Based on the last 30 days of history</CardDescription>
        </Card.Header>
        <Card.Content className="flex flex-col gap-2 text-sm text-am-foreground">
          <ul className="list-disc space-y-1 pl-4 text-am-muted">
            <li>Vitamin C 1000 mg reached minimum stock in 2 branches.</li>
            <li>Suggested order: 120 units for 21 days of coverage.</li>
          </ul>
        </Card.Content>
        <Card.Footer>
          <Button size="sm" startIcon={<CheckIcon aria-hidden="true" className="size-4" />}>
            Approve order
          </Button>
          <Button
            size="sm"
            variant="secondary"
            startIcon={<EditIcon aria-hidden="true" className="size-4" />}
          >
            Adjust
          </Button>
          <IconButton
            label="Regenerate"
            size="sm"
            variant="tertiary"
            icon={<RefreshCwIcon aria-hidden="true" className="size-4" />}
            onClick={fn()}
          />
        </Card.Footer>
      </Card>

      <Card variant="filled" shape="lg" className="w-full max-w-md" aria-busy="true">
        <Card.Header>
          <Skeleton width="38%" height={20} />
          <Skeleton width="72%" height={24} />
          <Skeleton width="52%" height={14} />
        </Card.Header>
        <Card.Content className="flex flex-col gap-2">
          <Skeleton width="100%" height={14} />
          <Skeleton width="88%" height={14} />
          <Skeleton width="64%" height={14} />
        </Card.Content>
        <Card.Footer>
          <Skeleton width={120} height={36} />
          <Skeleton width={96} height={36} />
        </Card.Footer>
      </Card>
    </div>
  ),
}

export const VariantsAndShapes: Story = {
  render: () => (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Card variant="elevated" shape="lg">
        <Card.Header>
          <Card.Eyebrow>Elevated · lg</Card.Eyebrow>
          <Card.Title>Standard highlight</Card.Title>
          <CardDescription>Border and soft shadow</CardDescription>
        </Card.Header>
        <Card.Content>
          <p className="text-sm text-am-muted">Ideal for showcases and product grids.</p>
        </Card.Content>
      </Card>

      <Card variant="outlined" shape="md">
        <Card.Header>
          <Card.Eyebrow>Outlined · md</Card.Eyebrow>
          <Card.Title>Clean surface</Card.Title>
          <CardDescription>No shadow</CardDescription>
        </Card.Header>
        <Card.Content>
          <p className="text-sm text-am-muted">Great for panels and dense lists.</p>
        </Card.Content>
      </Card>

      <Card variant="filled" shape="sm">
        <Card.Header>
          <Card.Eyebrow>Filled · sm</Card.Eyebrow>
          <Card.Title>Supporting block</Card.Title>
          <CardDescription>Filled background</CardDescription>
        </Card.Header>
        <Card.Content>
          <p className="text-sm text-am-muted">Groups secondary content without a border.</p>
        </Card.Content>
      </Card>

      <Card variant="interactive" shape="square">
        <Card.Header>
          <Card.Eyebrow>Interactive · square</Card.Eyebrow>
          <Card.Title>Clickable card</Card.Title>
          <CardDescription>Sharp corners with focus</CardDescription>
        </Card.Header>
        <Card.Content>
          <Link href="#details" className="after:absolute after:inset-0">
            Open full summary
          </Link>
        </Card.Content>
      </Card>
    </div>
  ),
}
