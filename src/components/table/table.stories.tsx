import type { Meta, StoryObj } from '@storybook/react-vite'
import { CheckIcon, EditIcon, MoreVerticalIcon, SparklesIcon, TrashIcon } from '../icon'
import { useState } from 'react'
import { fn } from 'storybook/test'
import { Badge } from '../badge/badge'
import { Button } from '../button/button'
import { Checkbox } from '../checkbox/checkbox'
import { IconButton } from '../icon-button/icon-button'
import { Menu } from '../menu/menu'
import { Skeleton } from '../skeleton/skeleton'
import { Table, TableCell, TableHead, type SortDirection } from './table'

const meta = {
  title: 'Components/Data Display/Table',
  component: Table,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Semantic table with keyboard-accessible scrollable container (`role="region"` + `tabIndex={0}`), variants (`bordered`, `striped`, `default`), density (`comfortable`, `compact`), sorting (`aria-sort`), row selection, and empty/loading states.',
      },
    },
  },
} satisfies Meta<typeof Table>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => (
    <Table variant="bordered" responsive="cards" regionLabel="Order items">
      <Table.Caption>Order #1042 items</Table.Caption>
      <Table.Header>
        <Table.Row>
          <TableHead>Product</TableHead>
          <TableHead numeric>Qty.</TableHead>
          <TableHead numeric>Amount</TableHead>
          <TableHead>Status</TableHead>
          <TableHead align="right">Actions</TableHead>
        </Table.Row>
      </Table.Header>
      <Table.Body>
        <Table.Row>
          <TableCell label="Product">
            <div className="flex flex-col max-sm:items-end">
              <span className="font-medium">Acetaminophen 500 mg</span>
              <span className="text-xs text-am-muted">SKU: ACE-500</span>
            </div>
          </TableCell>
          <TableCell label="Qty." numeric>
            2
          </TableCell>
          <TableCell label="Amount" numeric>
            $25.80
          </TableCell>
          <TableCell label="Status">
            <Badge tone="success">In stock</Badge>
          </TableCell>
          <TableCell label="Actions" align="right">
            <Menu
              align="end"
              trigger={
                <IconButton
                  label="Actions for Acetaminophen 500 mg"
                  size="sm"
                  icon={<MoreVerticalIcon aria-hidden="true" className="size-4" />}
                />
              }
              items={[
                {
                  id: 'edit',
                  label: 'Edit quantity',
                  icon: <EditIcon aria-hidden="true" className="size-4" />,
                  onSelect: fn(),
                },
                {
                  id: 'remove',
                  label: 'Remove item',
                  icon: <TrashIcon aria-hidden="true" className="size-4" />,
                  danger: true,
                  separatorBefore: true,
                  onSelect: fn(),
                },
              ]}
            />
          </TableCell>
        </Table.Row>
        <Table.Row>
          <TableCell label="Product">
            <div className="flex flex-col max-sm:items-end">
              <span className="font-medium">Vitamin C 1000 mg</span>
              <span className="text-xs text-am-muted">SKU: VIT-1000</span>
            </div>
          </TableCell>
          <TableCell label="Qty." numeric>
            1
          </TableCell>
          <TableCell label="Amount" numeric>
            $49.90
          </TableCell>
          <TableCell label="Status">
            <Badge tone="warning">Low stock</Badge>
          </TableCell>
          <TableCell label="Actions" align="right">
            <Menu
              align="end"
              trigger={
                <IconButton
                  label="Actions for Vitamin C 1000 mg"
                  size="sm"
                  icon={<MoreVerticalIcon aria-hidden="true" className="size-4" />}
                />
              }
              items={[
                {
                  id: 'edit',
                  label: 'Edit quantity',
                  icon: <EditIcon aria-hidden="true" className="size-4" />,
                  onSelect: fn(),
                },
              ]}
            />
          </TableCell>
        </Table.Row>
      </Table.Body>
    </Table>
  ),
}

function SortableTableDemo() {
  const [sort, setSort] = useState<SortDirection>('asc')
  const [selected, setSelected] = useState<string[]>(['item-1'])

  const rows = [
    { id: 'item-1', name: 'Sunscreen SPF 60', stock: 42, price: 64.9 },
    { id: 'item-2', name: 'Hyaluronic Acid Serum', stock: 14, price: 74.9 },
    { id: 'item-3', name: 'Vitamin C 1000 mg', stock: 6, price: 49.9 },
  ].sort((a, b) => (sort === 'asc' ? a.stock - b.stock : b.stock - a.stock))

  const toggleRow = (id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    )
  }

  return (
    <Table variant="striped" regionLabel="Sortable inventory">
      <Table.Caption srOnly>Inventory with sorting and selection</Table.Caption>
      <Table.Header>
        <Table.Row>
          <TableHead className="w-10">Sel.</TableHead>
          <TableHead>Product</TableHead>
          <TableHead
            numeric
            sortDirection={sort}
            onSort={() => setSort((prev) => (prev === 'asc' ? 'desc' : 'asc'))}
          >
            Stock
          </TableHead>
          <TableHead numeric>Price</TableHead>
        </Table.Row>
      </Table.Header>
      <Table.Body>
        {rows.map((row) => {
          const isSelected = selected.includes(row.id)
          return (
            <Table.Row key={row.id} selected={isSelected}>
              <TableCell>
                <Checkbox
                  label={<span className="sr-only">Select {row.name}</span>}
                  checked={isSelected}
                  onChange={() => toggleRow(row.id)}
                />
              </TableCell>
              <TableCell className="font-medium">{row.name}</TableCell>
              <TableCell numeric>{row.stock} units</TableCell>
              <TableCell numeric>${row.price.toFixed(2)}</TableCell>
            </Table.Row>
          )
        })}
      </Table.Body>
    </Table>
  )
}

export const SortableAndSelectable: Story = {
  render: () => <SortableTableDemo />,
}

export const AiAudit: Story = {
  render: () => (
    <Table variant="bordered" density="compact" regionLabel="AI restock suggestions">
      <Table.Caption>AI-generated restock suggestions</Table.Caption>
      <Table.Header>
        <Table.Row>
          <TableHead>Item</TableHead>
          <TableHead>Confidence / Sources</TableHead>
          <TableHead numeric>Suggestion</TableHead>
          <TableHead align="right">Audit</TableHead>
        </Table.Row>
      </Table.Header>
      <Table.Body>
        <Table.Row>
          <TableCell className="font-medium">Vitamin C 1000 mg</TableCell>
          <TableCell>
            <Badge tone="primary">
              <SparklesIcon aria-hidden="true" className="size-3.5" />
              High · 3 sources
            </Badge>
          </TableCell>
          <TableCell numeric>+120 units</TableCell>
          <TableCell align="right">
            <div className="inline-flex items-center gap-1.5">
              <Button size="sm" startIcon={<CheckIcon aria-hidden="true" className="size-3.5" />}>
                Approve
              </Button>
              <Button size="sm" variant="tertiary">
                Edit
              </Button>
            </div>
          </TableCell>
        </Table.Row>
        <Table.Row>
          <TableCell className="font-medium">Acetaminophen 500 mg</TableCell>
          <TableCell>
            <Badge tone="warning">Medium · 1 source</Badge>
          </TableCell>
          <TableCell numeric>+60 units</TableCell>
          <TableCell align="right">
            <div className="inline-flex items-center gap-1.5">
              <Button size="sm" startIcon={<CheckIcon aria-hidden="true" className="size-3.5" />}>
                Approve
              </Button>
              <Button size="sm" variant="tertiary">
                Edit
              </Button>
            </div>
          </TableCell>
        </Table.Row>
      </Table.Body>
    </Table>
  ),
}

export const LoadingAndEmpty: Story = {
  render: () => (
    <div className="flex flex-col gap-6">
      <Table variant="bordered" regionLabel="Loading orders" aria-busy="true">
        <Table.Header>
          <Table.Row>
            <TableHead>Product</TableHead>
            <TableHead numeric>Quantity</TableHead>
            <TableHead>Status</TableHead>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {[0, 1, 2].map((row) => (
            <Table.Row key={row}>
              <TableCell>
                <Skeleton width="65%" height={16} />
              </TableCell>
              <TableCell numeric>
                <Skeleton width={40} height={16} className="ml-auto" />
              </TableCell>
              <TableCell>
                <Skeleton width={90} height={22} />
              </TableCell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>

      <Table variant="bordered" regionLabel="Empty table">
        <Table.Header>
          <Table.Row>
            <TableHead>Product</TableHead>
            <TableHead numeric>Quantity</TableHead>
            <TableHead>Status</TableHead>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          <Table.Empty
            colSpan={3}
            title="No items found"
            description="Adjust the filters or add a new product to get started."
            action={
              <Button size="sm" variant="secondary">
                Clear filters
              </Button>
            }
          />
        </Table.Body>
      </Table>
    </div>
  ),
}
