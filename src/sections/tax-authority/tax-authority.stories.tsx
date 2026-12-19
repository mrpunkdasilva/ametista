import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import type { UploadedFileItem } from '../../components/file-upload/file-upload'
import { Stack, Text } from '../../primitives'
import { Section } from '../layouts/section'
import { DarfCarneLeaoCalculator } from './darf-carne-leao'
import { IrpfStatusTracker } from './irpf-status-tracker'
import {
  MalhaFinaAndCndPanel,
  type FederalCndCertificate,
  type MalhaFinaDiscrepancyItem,
} from './malha-fina-cnd'

const meta: Meta = {
  title: 'Solutions/Tax Authority/Receita Federal & Tax Portal',
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Receita Federal & Tax Authority domain components: IRPF/IRPJ filing status timeline with refund batch and copyable receipt, monthly Carnê-Leão / GCAP / Foreign Income DARF calculator with SELIC/fine estimation and barcode/Pix generator, and Malha Fina discrepancy resolution with Federal CND certificate preview.',
      },
    },
  },
}

export default meta

type Story = StoryObj

const initialDiscrepancies: MalhaFinaDiscrepancyItem[] = [
  {
    id: 'dmed-clinic',
    title: 'Medical expense receipt mismatch (DMED)',
    description: 'Declared R$ 4.200,00 for Clinica Paulista, but DMED reported R$ 3.450,00.',
    source: 'DMED',
    severity: 'high',
    discrepancyAmount: 750,
    resolved: false,
  },
  {
    id: 'dirf-freelance',
    title: 'Omitted withholding income report (DIRF)',
    description: 'Consulting invoice #412 issued in October was not included in taxable income.',
    source: 'DIRF',
    severity: 'medium',
    discrepancyAmount: 1850,
    resolved: false,
  },
  {
    id: 'efin-savings',
    title: 'Bank yield reconciliation confirmed',
    description: 'Year-end balance matches e-Financeira report.',
    source: 'e-Financeira',
    severity: 'low',
    resolved: true,
  },
]

const sampleCnd: FederalCndCertificate = {
  status: 'negative',
  certificateNumber: '2026.0049.8821-74',
  taxpayerName: 'Mariana Costa Engenharia Ltda',
  taxpayerDocument: '12.345.678/0001-90',
  issuedAt: '18 May 2026, 09:42',
  issuedDateTime: '2026-05-18T09:42:00',
  validUntil: '14 November 2026',
  validUntilDateTime: '2026-11-14',
  verificationCode: 'A9F4.881C.2026.RFB7.9912',
}

export const CompletePortal: Story = {
  render: function CompletePortalStory() {
    const [discrepancies, setDiscrepancies] = useState(initialDiscrepancies)
    const [files, setFiles] = useState<UploadedFileItem[]>([
      {
        id: 'receipt-dmed',
        name: 'medical-receipt-2025.pdf',
        size: 312400,
        status: 'done',
        progress: 100,
      },
    ])
    const [feedback, setFeedback] = useState<string | null>(null)

    return (
      <Section spacing="spacious">
        <Stack space={10}>
          {feedback ? (
            <Text variant="caption" className="text-am-primary">
              {feedback}
            </Text>
          ) : null}

          <IrpfStatusTracker
            declarationType="IRPF"
            exerciseYear="2026 / 2025"
            taxpayerName="Mariana Almeida Costa"
            taxpayerDocument="***.482.910-**"
            currentStage="refund-queue"
            receiptNumber="94.18.2204.9910-44"
            transmittedAt="24 Mar 2026, 14:15"
            transmittedDateTime="2026-03-24T14:15:00"
            refundBatch="2nd Batch — 2026"
            refundDate="30 Jun 2026"
            refundAmount={4280.45}
            refundDestination="Pix CPF (Banco Itaú)"
            onDownloadReceipt={() => setFeedback('IRPF receipt PDF download started.')}
            onStartRectification={() => setFeedback('Rectification draft initialized.')}
          />

          <DarfCarneLeaoCalculator
            onGenerateDarf={(payload) =>
              setFeedback(
                `DARF ${payload.calculation.revenueCode} issued for ${payload.competence}.`,
              )
            }
            onDownloadDarfPdf={(payload) =>
              setFeedback(`DARF PDF download started for ${payload.competence}.`)
            }
          />

          <MalhaFinaAndCndPanel
            discrepancies={discrepancies}
            onToggleDiscrepancy={(id, resolved) =>
              setDiscrepancies((prev) =>
                prev.map((item) => (item.id === id ? { ...item, resolved } : item)),
              )
            }
            files={files}
            onFilesChange={setFiles}
            onSubmitDefense={() => setFeedback('Supporting documents submitted to e-CAC.')}
            cndCertificate={sampleCnd}
            onIssueCnd={() => setFeedback('Federal CND refreshed with Receita Federal.')}
            onDownloadCnd={() => setFeedback('Federal CND PDF download started.')}
          />
        </Stack>
      </Section>
    )
  },
}

export const IrpfMalhaFinaAlert: Story = {
  render: () => (
    <Section spacing="default">
      <IrpfStatusTracker
        declarationType="IRPJ"
        exerciseYear="2026 / 2025"
        taxpayerName="Horizonte Serviços Digitais S.A."
        taxpayerDocument="45.890.123/0001-12"
        currentStage="malha-fina"
        receiptNumber="88.71.0034.5120-19"
        transmittedAt="10 Apr 2026, 18:05"
        transmittedDateTime="2026-04-10T18:05:00"
        onDownloadReceipt={() => {}}
        onStartRectification={() => {}}
      />
    </Section>
  ),
}

export const DarfCalculatorOverdue: Story = {
  render: () => (
    <Section spacing="default">
      <DarfCarneLeaoCalculator
        defaultRegime="gcap"
        defaultCompetence="04/2026"
        defaultGrossIncome={35000}
        defaultDeductions={5000}
        defaultDaysOverdue={18}
        defaultMonthlySelicRate={0.87}
      />
    </Section>
  ),
}

export const MalhaFinaAndCndShowcase: Story = {
  render: () => (
    <Section spacing="default">
      <MalhaFinaAndCndPanel
        discrepancies={initialDiscrepancies}
        cndCertificate={{
          ...sampleCnd,
          status: 'positive-with-effects',
        }}
        onSubmitDefense={() => {}}
        onIssueCnd={() => {}}
        onDownloadCnd={() => {}}
      />
    </Section>
  ),
}
