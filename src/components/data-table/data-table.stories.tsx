import type { Meta, StoryObj } from '@storybook/react-vite'
import { DownloadIcon, PackageIcon, PlusIcon, TrashIcon } from '../icon'
import { fn } from 'storybook/test'
import { Badge } from '../badge/badge'
import { Button } from '../button/button'
import { DataTable, type DataTableColumn } from './data-table'

interface OrderItem {
  id: string
  sku: string
  product: string
  category: string
  quantity: number
  unitPrice: number
  status: 'In stock' | 'Low stock' | 'Out of stock'
}

const orders: OrderItem[] = [
  {
    id: 'ord-1',
    sku: 'ACE-500',
    product: 'Acetaminophen 500 mg',
    category: 'Analgesics',
    quantity: 120,
    unitPrice: 12.9,
    status: 'In stock',
  },
  {
    id: 'ord-2',
    sku: 'AMX-875',
    product: 'Amoxicillin 875 mg',
    category: 'Antibiotics',
    quantity: 14,
    unitPrice: 42.5,
    status: 'Low stock',
  },
  {
    id: 'ord-3',
    sku: 'VTC-1000',
    product: 'Vitamin C 1 g',
    category: 'Supplements',
    quantity: 85,
    unitPrice: 28.0,
    status: 'In stock',
  },
  {
    id: 'ord-4',
    sku: 'IBU-400',
    product: 'Ibuprofen 400 mg',
    category: 'Analgesics',
    quantity: 0,
    unitPrice: 18.4,
    status: 'Out of stock',
  },
  {
    id: 'ord-5',
    sku: 'OMP-20',
    product: 'Omeprazole 20 mg',
    category: 'Gastrointestinal',
    quantity: 64,
    unitPrice: 22.5,
    status: 'In stock',
  },
  {
    id: 'ord-6',
    sku: 'LOR-10',
    product: 'Loratadine 10 mg',
    category: 'Antihistamines',
    quantity: 9,
    unitPrice: 15.75,
    status: 'Low stock',
  },
]

const statusTone = {
  'In stock': 'success',
  'Low stock': 'warning',
  'Out of stock': 'danger',
} as const

const baseColumns: DataTableColumn<OrderItem>[] = [
  {
    key: 'product',
    header: 'Product',
    sortable: true,
  },
  {
    key: 'sku',
    header: 'SKU',
    sortable: true,
  },
  {
    key: 'category',
    header: 'Category',
    sortable: true,
  },
  {
    key: 'quantity',
    header: 'Qty.',
    sortable: true,
    numeric: true,
  },
  {
    key: 'unitPrice',
    header: 'Unit price',
    sortable: true,
    numeric: true,
    cell: (row) => `$${row.unitPrice.toFixed(2)}`,
  },
  {
    key: 'status',
    header: 'Status',
    sortable: true,
    cell: (row) => <Badge tone={statusTone[row.status]}>{row.status}</Badge>,
  },
]

const meta = {
  title: 'Components/Data/DataTable',
  component: DataTable<OrderItem>,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'High-level data table composing `Table`, `Pagination`, `Checkbox`, `Skeleton`, and `EmptyState` with client-side sorting, pagination, batch row selection, sticky columns, and loading/empty states.',
      },
    },
  },
} satisfies Meta<typeof DataTable<OrderItem>>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    data: orders,
    columns: baseColumns,
    caption: 'Pharmacy inventory',
    regionLabel: 'Pharmacy inventory table',
    pageSize: 4,
    defaultSort: { key: 'product', direction: 'asc' },
    onSortChange: fn(),
    onPageChange: fn(),
  },
}

export const WithBatchSelectionAndStickyColumn: Story = {
  args: {
    data: orders,
    columns: [
      {
        key: 'product',
        header: 'Product',
        sortable: true,
        sticky: 'left',
        className: 'min-w-48',
      },
      ...baseColumns.slice(1, -1),
      {
        key: 'status',
        header: 'Status',
        sortable: true,
        sticky: 'right',
        cell: (row) => <Badge tone={statusTone[row.status]}>{row.status}</Badge>,
      },
    ],
    regionLabel: 'Selectable inventory table',
    selectable: true,
    defaultSelectedIds: ['ord-1', 'ord-3'],
    pageSize: 4,
    onSelectionChange: fn(),
    batchActions: (selectedIds) => (
      <>
        <Button size="sm" variant="secondary" onClick={() => fn()(selectedIds)}>
          <DownloadIcon aria-hidden="true" className="size-3.5" />
          Export ({selectedIds.length})
        </Button>
        <Button size="sm" variant="danger" onClick={() => fn()(selectedIds)}>
          <TrashIcon aria-hidden="true" className="size-3.5" />
          Remove
        </Button>
      </>
    ),
  },
}

export const LoadingState: Story = {
  args: {
    data: [],
    columns: baseColumns,
    regionLabel: 'Loading inventory table',
    selectable: true,
    loading: true,
    loadingRows: 5,
  },
}

export const EmptyState: Story = {
  args: {
    data: [],
    columns: baseColumns,
    emptyIcon: <PackageIcon aria-hidden="true" className="size-6" />,
    emptyTitle: 'No products found',
    emptyDescription: 'Try adjusting your filters or add a new product to the inventory.',
    emptyAction: (
      <Button onClick={fn()}>
        <PlusIcon aria-hidden="true" className="size-4" />
        Add product
      </Button>
    ),
  },
}
