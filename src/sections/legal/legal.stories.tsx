import type { Meta, StoryObj } from '@storybook/react-vite'
import { useMemo, useState } from 'react'
import { Section } from '../layouts/section'
import {
  CaseDetailHeader,
  CaseList,
  ProceduralTimeline,
  ProcessSearchToolbar,
  type LegalCaseRecord,
  type ProcessSearchFilters,
} from './case-management'
import {
  ClauseDiffViewer,
  ContractLifecyclePanel,
  FeeAndTimeBillingPanel,
} from './contracts-and-billing'
import {
  ClientPortalView,
  ConsultationBooking,
  DeadlineCalculator,
  LegalCalendar,
  LegalIntakeFlow,
} from './deadlines-and-intake'
import { JurisprudenceSearch, LgpdPrivacyCenter } from './lgpd-and-research'

const meta: Meta = {
  title: 'Solutions/LegalTech/Legal Practice Suite',
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'LegalTech and law firm components for CNJ case management, CPC/CLT deadline calculation, client intake, electronic contract signing, fee billing, LGPD compliance, and jurisprudence search.',
      },
    },
  },
}

export default meta

type Story = StoryObj

const sampleCases: LegalCaseRecord[] = [
  {
    id: 'case-1',
    cnj: '1023456-78.2025.8.26.0100',
    title: 'Silva Comércio Ltda. vs. Banco Horizonte S.A.',
    tribunal: 'TJSP',
    area: 'Empresarial',
    phase: 'Conhecimento',
    status: 'Ativo',
    fatalDeadline: '2026-05-18',
    daysToDeadline: 2,
    lastMovement: 'Intimação para apresentação de réplica no prazo de 15 dias úteis.',
    lastSyncSource: 'DJEN',
    responsibleLawyer: 'Dra. Camila Duarte',
    courtUnit: '14ª Vara Cível Central — São Paulo/SP',
    caseValue: 'R$ 240.000,00',
  },
  {
    id: 'case-2',
    cnj: '0004512-33.2024.5.02.0011',
    title: 'Marcos Almeida vs. Logística Express S.A.',
    tribunal: 'TRT-2',
    area: 'Trabalhista',
    phase: 'Recursal',
    status: 'Em recurso',
    fatalDeadline: '2026-05-26',
    daysToDeadline: 10,
    lastMovement: 'Recurso Ordinário distribuído para a 5ª Turma.',
    lastSyncSource: 'DataJud',
    responsibleLawyer: 'Dr. Rafael Nogueira',
    courtUnit: '11ª Vara do Trabalho — São Paulo/SP',
    caseValue: 'R$ 85.000,00',
  },
]

function CaseManagementWorkspaceDemo() {
  const [filters, setFilters] = useState<ProcessSearchFilters>({
    query: '',
    cnj: '',
    tribunal: 'all',
    area: 'all',
    phase: 'all',
    status: 'all',
  })

  const filtered = useMemo(
    () =>
      sampleCases.filter((item) => {
        const matchesQuery =
          !filters.query ||
          item.title.toLowerCase().includes(filters.query.toLowerCase()) ||
          item.responsibleLawyer.toLowerCase().includes(filters.query.toLowerCase())
        const matchesCnj = !filters.cnj || item.cnj.includes(filters.cnj)
        const matchesTribunal =
          filters.tribunal === 'all' || item.tribunal === filters.tribunal
        const matchesArea = filters.area === 'all' || item.area === filters.area
        const matchesPhase = filters.phase === 'all' || item.phase === filters.phase
        const matchesStatus = filters.status === 'all' || item.status === filters.status
        return (
          matchesQuery &&
          matchesCnj &&
          matchesTribunal &&
          matchesArea &&
          matchesPhase &&
          matchesStatus
        )
      }),
    [filters],
  )

  return (
    <Section spacing="default" surface="muted">
      <ProcessSearchToolbar
        filters={filters}
        onFiltersChange={setFilters}
        suggestions={sampleCases.map((item) => ({
          value: item.title,
          label: item.cnj,
          description: item.title,
        }))}
        onSync={() => {}}
      />
      <CaseList cases={filtered} onBatchExport={() => {}} />
      <CaseDetailHeader
        cnj="1023456-78.2025.8.26.0100"
        title="Ação Revisional de Contrato Bancário"
        status="Ativo"
        proceduralClass="Procedimento Comum Cível"
        subject="Contratos Bancários / Revisão de Juros"
        courtUnit="14ª Vara Cível Central — São Paulo/SP"
        caseValue="R$ 240.000,00"
        judicialSecrecy={false}
        activeParties={[
          { name: 'Silva Comércio Ltda.', lawyer: 'Dra. Camila Duarte', oab: 'OAB/SP 312.409' },
        ]}
        passiveParties={[
          { name: 'Banco Horizonte S.A.', lawyer: 'Dr. Henrique Costa', oab: 'OAB/SP 198.221' },
        ]}
      />
      <ProceduralTimeline
        movements={[
          {
            id: 'm1',
            category: 'Intimações',
            title: 'Publicação DJe — Intimação para Réplica',
            description: 'Prazo de 15 dias úteis conforme Art. 350 do CPC.',
            timestamp: '16/05/2026',
            dateTime: '2026-05-16',
            status: 'current',
            precedentCitation: {
              index: 'STJ',
              label: 'Súmula 381 STJ',
            },
          },
          {
            id: 'm2',
            category: 'Petições',
            title: 'Contestação protocolada pelo Polo Passivo',
            timestamp: '02/05/2026',
            dateTime: '2026-05-02',
            status: 'completed',
          },
        ]}
      />
    </Section>
  )
}

export const CaseManagementWorkspace: Story = {
  render: () => <CaseManagementWorkspaceDemo />,
}

export const DeadlinesAndClientIntake: Story = {
  render: () => (
    <Section spacing="default" surface="muted">
      <DeadlineCalculator defaultPublicationDate="2026-05-04" defaultDays={15} />
      <LegalCalendar
        events={[
          {
            id: 'e1',
            category: 'Prazos Fatais',
            title: 'Protocolo de Réplica à Contestação',
            caseCnj: '1023456-78.2025.8.26.0100',
            date: '18/05/2026',
            time: '23:59',
            urgent: true,
          },
          {
            id: 'e2',
            category: 'Audiências',
            title: 'Audiência de Conciliação',
            caseCnj: '0004512-33.2024.5.02.0011',
            date: '22/05/2026',
            time: '14:30',
            modality: 'Telepresencial',
            locationOrLink: 'https://tj.jus.br/sala/audiencia-4512',
          },
        ]}
      />
      <LegalIntakeFlow restrictedEntities={['Banco Horizonte S.A.']} />
      <ConsultationBooking
        pixCode="00020126580014BR.GOV.BCB.PIX0136juridico@opala.adv.br5204000053039865802BR"
        feeLabel="R$ 450,00"
      />
      <ClientPortalView
        clientName="Mariana Oliveira"
        caseTitle="Ação de Indenização por Danos Morais"
        cnj="1023456-78.2025.8.26.0100"
        pendingDocumentsLabel="Enviar comprovante de residência atualizado"
        financialSummary={{
          totalAgreed: 'R$ 6.000,00',
          paidAmount: 'R$ 3.000,00',
          nextInstallment: '20/05/2026 (R$ 1.500,00)',
        }}
        stages={[
          { id: 's1', title: 'Petição protocolada', status: 'completed', timestamp: '10/03/2026' },
          { id: 's2', title: 'Aguardando manifestação', status: 'current', timestamp: 'Em curso' },
          { id: 's3', title: 'Audiência marcada', status: 'upcoming' },
          { id: 's4', title: 'Sentença', status: 'upcoming' },
        ]}
      />
    </Section>
  ),
}

export const ContractsAndBilling: Story = {
  render: () => (
    <Section spacing="default" surface="muted">
      <ContractLifecyclePanel
        contractTitle="Contrato de Prestação de Serviços Jurídicos — Retainer Empresarial"
        stage="Aguardando assinaturas"
        documentHash="e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
        signatories={[
          {
            id: 'sig-1',
            order: 1,
            name: 'Dra. Camila Duarte',
            role: 'Sócia Responsável',
            status: 'Assinado',
            signedAt: '15/05/2026 10:12',
          },
          {
            id: 'sig-2',
            order: 2,
            name: 'Carlos Eduardo Silva',
            role: 'Representante Legal — Contratante',
            status: 'Pendente',
          },
        ]}
        auditTrail={[
          {
            id: 'a1',
            actor: 'Dra. Camila Duarte',
            action: 'assinou eletronicamente o documento',
            ipAddress: '187.45.120.14',
            timestamp: '15/05/2026 10:12',
          },
        ]}
      />
      <ClauseDiffViewer
        clauses={[
          {
            id: 'c1',
            clauseTitle: 'Cláusula 5ª — Multa Rescisória',
            before: 'A rescisão antecipada implicará multa de 30% sobre o saldo remanescente.',
            after: 'A rescisão antecipada mediante aviso prévio de 30 dias implicará multa de 10%.',
          },
        ]}
      />
      <FeeAndTimeBillingPanel
        feeModel="Recorrente / Partido"
        escrowBalance={45000}
        courtCostsTotal={3800}
        timesheetEntries={[
          {
            id: 't1',
            caseCnj: '1023456-78.2025.8.26.0100',
            lawyer: 'Dra. Camila Duarte',
            hours: 2.5,
            activity: 'Revisão de minuta contratual',
          },
        ]}
        installments={[
          {
            id: 'i1',
            description: 'Parcela 01/04 — Honorários Iniciais',
            dueDate: '10/04/2026',
            amount: 4500,
            status: 'Pago',
          },
          {
            id: 'i2',
            description: 'Parcela 02/04 — Mensalidade Maio',
            dueDate: '10/05/2026',
            amount: 4500,
            status: 'Em aberto',
          },
        ]}
        chartData={[
          { label: 'Alvarás', value: 45000 },
          { label: 'Honorários', value: 18000 },
          { label: 'Custas', value: 3800 },
        ]}
      />
    </Section>
  ),
}

export const LgpdAndJurisprudence: Story = {
  render: () => (
    <Section spacing="default" surface="muted">
      <LgpdPrivacyCenter
        consentHistory={[
          {
            id: 'h1',
            actor: 'Mariana Oliveira',
            action: 'aceitou termos de confidencialidade e política LGPD',
            time: '12/05/2026 09:30',
          },
        ]}
      />
      <JurisprudenceSearch
        precedents={[
          {
            id: 'p1',
            tribunal: 'STJ',
            code: 'Súmula 381',
            title: 'Revisão de cláusulas abusivas em contratos bancários',
            summary:
              'Nos contratos bancários, é vedado ao julgador conhecer, de ofício, da abusividade das cláusulas.',
            formattedCitation:
              'STJ, Súmula 381, Segunda Seção, julgado em 22/04/2009, DJe 05/05/2009.',
          },
          {
            id: 'p2',
            tribunal: 'STJ',
            code: 'Tema 952',
            title: 'Repetitivo — Capitalização mensal de juros',
            summary:
              'É permitida a capitalização de juros com periodicidade inferior a um ano em contratos celebrados após 31/03/2000.',
            formattedCitation: 'STJ, REsp 973.827/RS (Tema 952), Rel. Min. Maria Isabel Gallotti.',
          },
        ]}
        draftReview={{
          title: 'Adequação de tese preliminar à Súmula 381/STJ',
          before: 'Requer-se o reconhecimento de ofício da abusividade dos encargos contratuais.',
          after:
            'Requer-se a revisão expressa das cláusulas de encargos contratuais, nos termos da Súmula 381 do STJ.',
        }}
      />
    </Section>
  ),
}
