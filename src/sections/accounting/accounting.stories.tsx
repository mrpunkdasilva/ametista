import type { Meta, StoryObj } from '@storybook/react-vite'
import { DollarSign, Receipt, TrendingDown, TrendingUp } from 'lucide-react'
import { useState } from 'react'
import type { UploadedFileItem } from '../../components/file-upload/file-upload'
import type { TimelineItem } from '../../components/timeline/timeline'
import { Stack, Text } from '../../primitives'
import { Section } from '../layouts/section'
import { formatAccountingCurrency } from './accounting-meta'
import {
  CompanyOpeningTracker,
  FinancialSnapshot,
} from './company-and-financials'
import {
  MonthlyDocumentDropzone,
  type DocumentChecklistItem,
} from './monthly-documents'
import {
  TaxObligationsCalendar,
  type TaxObligationItem,
} from './tax-obligations'

const meta: Meta = {
  title: 'Solutions/Accounting/Accounting & BPO Portal',
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Accounting, Financial BPO, and Despachante domain components: monthly tax obligations calendar (DAS, DARF, FGTS, INSS, IPTU), guided client document dropzone with close timeline, company opening/vehicle transfer stepper, and executive Revenue x Expenses x Taxes snapshot.',
      },
    },
  },
}

export default meta

type Story = StoryObj

const initialObligations: TaxObligationItem[] = [
  {
    id: 'das-11-2026',
    taxType: 'DAS',
    title: 'Simples Nacional — DAS',
    competence: '11/2026',
    dueDate: '20/12/2026',
    dueDateTime: '2026-12-20',
    amount: 3480.5,
    status: 'due',
    barcode: '85800000034 8 05000281226 1 61202600012 3 00000000001 9',
    pixCode: '00020126580014br.gov.bcb.pix0136das-11-2026-simples5204000053039865802BR',
    pdfUrl: '#das-11-2026',
  },
  {
    id: 'fgts-11-2026',
    taxType: 'FGTS',
    title: 'FGTS Digital',
    competence: '11/2026',
    dueDate: '20/12/2026',
    dueDateTime: '2026-12-20',
    amount: 1640.0,
    status: 'due',
    pixCode: '00020126580014br.gov.bcb.pix0136fgts-digital-11-2026520400005303986',
    pdfUrl: '#fgts-11-2026',
  },
  {
    id: 'inss-11-2026',
    taxType: 'INSS',
    title: 'INSS Patronal (DCTFWeb)',
    competence: '11/2026',
    dueDate: '20/12/2026',
    dueDateTime: '2026-12-20',
    amount: 2190.75,
    status: 'paid',
    barcode: '85850000021 9 07500281226 4 61202600045 8 00000000002 1',
    pdfUrl: '#inss-11-2026',
  },
  {
    id: 'darf-11-2026',
    taxType: 'DARF',
    title: 'DARF IRRF Payroll',
    competence: '11/2026',
    dueDate: '10/12/2026',
    dueDateTime: '2026-12-10',
    amount: 890.2,
    status: 'overdue',
    barcode: '85820000008 9 02000281210 2 61202600099 1 00000000003 7',
    pixCode: '00020126580014br.gov.bcb.pix0136darf-irrf-11-2026520400005303986',
    pdfUrl: '#darf-11-2026',
  },
  {
    id: 'iptu-2026',
    taxType: 'IPTU',
    title: 'IPTU Commercial Headquarters',
    competence: '12/2026',
    dueDate: '15/12/2026',
    dueDateTime: '2026-12-15',
    amount: 620.0,
    status: 'paid',
    barcode: '81620000006 2 00000281215 9 61202600112 0 00000000004 5',
    pdfUrl: '#iptu-2026',
  },
]

const initialChecklist: DocumentChecklistItem[] = [
  {
    id: 'bank-main',
    category: 'bank-statement',
    label: 'Checking account statements (OFX & PDF)',
    description: 'Include all corporate bank accounts from Nov 01 to Nov 30.',
    completed: true,
    required: true,
  },
  {
    id: 'invoices-out',
    category: 'invoice',
    label: 'Issued & received invoices (NF-e / NFS-e XML)',
    description: 'Exported from the municipal or state portal.',
    completed: true,
    required: true,
  },
  {
    id: 'timesheet',
    category: 'timesheet',
    label: 'Monthly employee timesheet & overtime report',
    description: 'Signed summary including absences and medical certificates.',
    completed: false,
    required: true,
  },
  {
    id: 'receipts',
    category: 'tax-receipt',
    label: 'Paid tax receipts & utility bills',
    description: 'Optional supporting receipts for BPO reconciliation.',
    completed: false,
    required: false,
  },
]

const closeTimeline: TimelineItem[] = [
  {
    id: 'step-1',
    title: 'Client document upload',
    description: 'Bank statements and XML invoices received.',
    timestamp: 'Dec 03, 09:40',
    dateTime: '2026-12-03T09:40:00',
    status: 'completed',
  },
  {
    id: 'step-2',
    title: 'Bank reconciliation & classification',
    description: 'BPO team matching entries against corporate statements.',
    timestamp: 'Dec 05, 14:20',
    dateTime: '2026-12-05T14:20:00',
    status: 'current',
  },
  {
    id: 'step-3',
    title: 'Tax calculation & guide issuance',
    description: 'Generation of DAS, DARF, and FGTS guides.',
    timestamp: 'Expected Dec 12',
    status: 'upcoming',
  },
  {
    id: 'step-4',
    title: 'Monthly DRE & balance sheet delivery',
    description: 'Executive report published to the client portal.',
    timestamp: 'Expected Dec 18',
    status: 'upcoming',
  },
]

function TaxObligationsDemo() {
  const [obligations, setObligations] = useState(initialObligations)
  const [lastDownloaded, setLastDownloaded] = useState<string | null>(null)

  return (
    <Section spacing="default" surface="muted">
      <Stack space={4}>
        {lastDownloaded ? (
          <Text variant="caption" className="text-am-primary">
            Triggered PDF download for guide: {lastDownloaded}
          </Text>
        ) : null}
        <TaxObligationsCalendar
          obligations={obligations}
          monthLabel="December 2026"
          onDownloadPdf={(id) => setLastDownloaded(id)}
          onMarkAsPaid={(id) =>
            setObligations((prev) =>
              prev.map((item) => (item.id === id ? { ...item, status: 'paid' } : item)),
            )
          }
        />
      </Stack>
    </Section>
  )
}

export const TaxObligationsCalendarOverview: Story = {
  render: () => <TaxObligationsDemo />,
}

function MonthlyDocumentsDemo() {
  const [checklist, setChecklist] = useState(initialChecklist)
  const [files, setFiles] = useState<UploadedFileItem[]>([
    {
      id: 'file-1',
      name: 'bank-statement-nov-2026.ofx',
      size: 148200,
      status: 'done',
    },
    {
      id: 'file-2',
      name: 'nfse-batch-nov-2026.zip',
      size: 2450000,
      status: 'done',
    },
  ])

  return (
    <Section spacing="default" surface="muted">
      <MonthlyDocumentDropzone
        competence="11/2026"
        checklist={checklist}
        onToggleChecklistItem={(id, completed) =>
          setChecklist((prev) =>
            prev.map((item) => (item.id === id ? { ...item, completed } : item)),
          )
        }
        files={files}
        onFilesChange={setFiles}
        timelineItems={closeTimeline}
        onSubmitBatch={() => {}}
      />
    </Section>
  )
}

export const MonthlyDocumentDropzonePortal: Story = {
  render: () => <MonthlyDocumentsDemo />,
}

export const CompanyOpeningAndPermits: Story = {
  render: () => (
    <Section spacing="default" surface="muted">
      <Stack space={6}>
        <CompanyOpeningTracker
          processType="cnpj-opening"
          entityName="Ametista Tech Soluções Ltda."
          protocolNumber="JUCESP-2026-88412"
          estimatedCompletion="Dec 22, 2026"
          currentStep={2}
          steps={[
            { id: 'viability', title: 'Viability Check', description: 'City hall & name approved' },
            { id: 'articles', title: 'Articles of Assoc.', description: 'Signed digitally' },
            { id: 'cnpj', title: 'CNPJ & State Reg.', description: 'In federal review' },
            { id: 'permit', title: 'Operating Permit', description: 'Municipal issuance' },
          ]}
          statusNote="Federal Revenue (DBE) protocol validated. Awaiting final municipal operating permit."
        />

        <CompanyOpeningTracker
          title="Vehicle Transfer Tracker"
          processType="vehicle-transfer"
          entityName="Fiat Strada Freedom • Plate RJA-4E21"
          protocolNumber="DETRAN-SP-90314"
          estimatedCompletion="Dec 19, 2026"
          currentStep={1}
          steps={[
            { id: 'inspection', title: 'ECV Inspection', description: 'Completed' },
            { id: 'fees', title: 'IPVA & Fee Clearance', description: 'Processing payment' },
            { id: 'crv', title: 'Digital CRLV-e', description: 'Issuance pending' },
          ]}
          statusNote="Transfer fee paid; awaiting DETRAN system clearance."
        />
      </Stack>
    </Section>
  ),
}

export const ExecutiveFinancialSnapshot: Story = {
  render: () => (
    <Section spacing="default" surface="muted">
      <FinancialSnapshot
        periodLabel="Q4 2026"
        metrics={[
          {
            id: 'revenue',
            label: 'Gross Revenue',
            value: formatAccountingCurrency(142500),
            change: '+12.4%',
            trend: 'up',
            icon: <TrendingUp aria-hidden="true" className="size-4" />,
            description: 'vs. previous month',
          },
          {
            id: 'expenses',
            label: 'Operating Expenses',
            value: formatAccountingCurrency(78200),
            change: '-3.1%',
            trend: 'down',
            icon: <TrendingDown aria-hidden="true" className="size-4" />,
            description: 'Payroll & suppliers',
          },
          {
            id: 'taxes',
            label: 'Tax Burden',
            value: formatAccountingCurrency(16890),
            change: '11.8% effective',
            trend: 'neutral',
            icon: <Receipt aria-hidden="true" className="size-4" />,
            description: 'DAS + INSS + FGTS',
          },
          {
            id: 'net',
            label: 'Net Result',
            value: formatAccountingCurrency(47410),
            change: '+18.2%',
            trend: 'up',
            icon: <DollarSign aria-hidden="true" className="size-4" />,
            description: '33.2% net margin',
          },
        ]}
        chartData={[
          { label: 'Aug', value: 118000 },
          { label: 'Sep', value: 124500 },
          { label: 'Oct', value: 131000 },
          { label: 'Nov', value: 142500 },
        ]}
        chartSeries={[
          { id: 'revenue', label: 'Revenue', values: [118000, 124500, 131000, 142500] },
          { id: 'expenses', label: 'Expenses', values: [76000, 79500, 80700, 78200] },
          { id: 'taxes', label: 'Taxes', values: [14100, 14900, 15600, 16890] },
        ]}
        chartSubtitle="Monthly evolution in BRL"
      />
    </Section>
  ),
}
