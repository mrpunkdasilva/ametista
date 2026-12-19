import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import {
  CaseDetailHeader,
  CaseList,
  ProceduralTimeline,
  ProcessSearchToolbar,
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

describe('LegalTech Section', () => {
  it('renders ProcessSearchToolbar and CaseList, and opens the quick preview Drawer', async () => {
    const user = userEvent.setup()
    const onFiltersChange = vi.fn()
    const onSelectCase = vi.fn()

    render(
      <>
        <ProcessSearchToolbar
          filters={{
            query: '',
            cnj: '',
            tribunal: 'all',
            area: 'all',
            phase: 'all',
            status: 'all',
          }}
          onFiltersChange={onFiltersChange}
        />
        <CaseList
          cases={[
            {
              id: 'c1',
              cnj: '1023456-78.2025.8.26.0100',
              title: 'Silva vs. Banco Horizonte',
              tribunal: 'TJSP',
              area: 'Empresarial',
              phase: 'Conhecimento',
              status: 'Ativo',
              fatalDeadline: '2026-05-18',
              daysToDeadline: 2,
              lastMovement: 'Intimação para réplica.',
              lastSyncSource: 'DJEN',
              responsibleLawyer: 'Dra. Camila Duarte',
            },
          ]}
          onSelectCase={onSelectCase}
        />
      </>,
    )

    expect(screen.getByText('1023456-78.2025.8.26.0100')).toBeInTheDocument()
    await user.click(
      screen.getByRole('button', { name: 'Visualizar processo 1023456-78.2025.8.26.0100' }),
    )
    expect(onSelectCase).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByText('Processo 1023456-78.2025.8.26.0100')).toBeInTheDocument()
  })

  it('renders CaseDetailHeader and filters ProceduralTimeline categories', async () => {
    const user = userEvent.setup()

    render(
      <>
        <CaseDetailHeader
          cnj="1023456-78.2025.8.26.0100"
          title="Ação Revisional"
          status="Ativo"
          proceduralClass="Procedimento Comum"
          subject="Contratos Bancários"
          courtUnit="14ª Vara Cível"
          caseValue="R$ 240.000,00"
          activeParties={[{ name: 'Silva Comércio Ltda.', lawyer: 'Dra. Camila Duarte' }]}
          passiveParties={[{ name: 'Banco Horizonte S.A.' }]}
        />
        <ProceduralTimeline
          movements={[
            {
              id: 'm1',
              category: 'Intimações',
              title: 'Publicação DJe — Réplica',
              timestamp: '16/05/2026',
              precedentCitation: { index: 'STJ', label: 'Súmula 381' },
            },
            {
              id: 'm2',
              category: 'Sentenças',
              title: 'Sentença homologada',
              timestamp: '20/05/2026',
            },
          ]}
        />
      </>,
    )

    expect(screen.getByText('Publicação DJe — Réplica')).toBeInTheDocument()
    expect(screen.getByText('Sentença homologada')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Sentenças' }))
    expect(screen.queryByText('Publicação DJe — Réplica')).not.toBeInTheDocument()
    expect(screen.getByText('Sentença homologada')).toBeInTheDocument()
  })

  it('calculates deadlines in DeadlineCalculator and filters LegalCalendar', async () => {
    const user = userEvent.setup()

    render(
      <>
        <DeadlineCalculator defaultPublicationDate="2026-05-04" defaultDays={15} />
        <LegalCalendar
          events={[
            {
              id: 'e1',
              category: 'Prazos Fatais',
              title: 'Protocolo de Réplica',
              caseCnj: '1023456-78.2025.8.26.0100',
              date: '18/05/2026',
              time: '23:59',
              urgent: true,
            },
            {
              id: 'e2',
              category: 'Audiências',
              title: 'Audiência Una',
              caseCnj: '0004512-33.2024.5.02.0011',
              date: '22/05/2026',
              time: '14:30',
              modality: 'Telepresencial',
            },
          ]}
        />
      </>,
    )

    expect(screen.getByText(/Prazo fatal: 2026-05-25/)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Audiências' }))
    expect(screen.queryByText('Protocolo de Réplica')).not.toBeInTheDocument()
    expect(screen.getByText('Audiência Una')).toBeInTheDocument()
  })

  it('detects conflict of interest in LegalIntakeFlow and exports .ics in ConsultationBooking', async () => {
    const user = userEvent.setup()
    const onExportIcs = vi.fn()

    render(
      <>
        <LegalIntakeFlow restrictedEntities={['Banco Horizonte S.A.']} />
        <ConsultationBooking
          pixCode="00020126580014BR.GOV.BCB.PIX"
          feeLabel="R$ 450,00"
          onExportIcs={onExportIcs}
        />
        <ClientPortalView
          clientName="Mariana Oliveira"
          caseTitle="Ação Indenizatória"
          cnj="1023456-78.2025.8.26.0100"
          pendingDocumentsLabel="Enviar RG"
          financialSummary={{
            totalAgreed: 'R$ 6.000,00',
            paidAmount: 'R$ 3.000,00',
            nextInstallment: '20/05/2026',
          }}
          stages={[{ id: 's1', title: 'Petição protocolada', status: 'completed' }]}
        />
      </>,
    )

    await user.click(screen.getByRole('button', { name: 'Próxima etapa' }))
    await user.type(
      screen.getByLabelText('Parte contrária (Nome ou Razão Social)'),
      'Banco Horizonte',
    )
    expect(screen.getByText('Possível conflito de interesses detectado')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Exportar .ics' }))
    expect(onExportIcs).toHaveBeenCalledTimes(1)
    expect(onExportIcs.mock.calls[0]?.[0]).toContain('BEGIN:VCALENDAR')
  })

  it('supports ContractLifecyclePanel, ClauseDiffViewer, and FeeAndTimeBillingPanel', async () => {
    const user = userEvent.setup()
    const onDecision = vi.fn()

    render(
      <>
        <ContractLifecyclePanel
          contractTitle="Contrato Retainer"
          stage="Aguardando assinaturas"
          documentHash="abc123def456"
          signatories={[
            { id: 's1', order: 1, name: 'Dra. Camila', role: 'Sócia', status: 'Assinado' },
          ]}
          auditTrail={[
            {
              id: 'a1',
              actor: 'Dra. Camila',
              action: 'assinou documento',
              ipAddress: '187.45.120.14',
              timestamp: '15/05/2026',
            },
          ]}
        />
        <ClauseDiffViewer
          clauses={[
            {
              id: 'cl-1',
              clauseTitle: 'Cláusula 5ª',
              before: 'Multa de 30%.',
              after: 'Multa de 10%.',
            },
          ]}
          onDecision={onDecision}
        />
        <FeeAndTimeBillingPanel
          feeModel="Fixo"
          escrowBalance={15000}
          courtCostsTotal={1200}
          installments={[
            {
              id: 'i1',
              description: 'Parcela 01',
              dueDate: '10/05/2026',
              amount: 3000,
              status: 'Pago',
            },
          ]}
          chartData={[{ label: 'Alvarás', value: 15000 }]}
        />
      </>,
    )

    await user.click(screen.getByRole('button', { name: 'Aceitar' }))
    expect(onDecision).toHaveBeenCalledWith('cl-1', 'accepted')
  })

  it('handles LgpdPrivacyCenter consent and JurisprudenceSearch precedents', async () => {
    const user = userEvent.setup()
    const onSavePreferences = vi.fn()

    render(
      <>
        <LgpdPrivacyCenter onSavePreferences={onSavePreferences} />
        <JurisprudenceSearch
          precedents={[
            {
              id: 'p1',
              tribunal: 'STJ',
              code: 'Súmula 381',
              title: 'Contratos Bancários',
              summary: 'Vedado conhecer de ofício a abusividade.',
              formattedCitation: 'STJ, Súmula 381.',
            },
          ]}
        />
      </>,
    )

    await user.click(screen.getByRole('button', { name: 'Salvar preferências' }))
    expect(onSavePreferences).toHaveBeenCalledTimes(1)
    expect(screen.getByText('Preferências LGPD salvas')).toBeInTheDocument()
    expect(screen.getByText('Contratos Bancários')).toBeInTheDocument()
  })

  it('passes axe-core WCAG 2.2 AA accessibility checks', async () => {
    const { container } = render(
      <>
        <CaseDetailHeader
          cnj="1023456-78.2025.8.26.0100"
          title="Ação Revisional"
          status="Ativo"
          proceduralClass="Procedimento Comum"
          subject="Contratos"
          courtUnit="14ª Vara Cível"
          caseValue="R$ 240.000,00"
          activeParties={[{ name: 'Silva Comércio Ltda.' }]}
          passiveParties={[{ name: 'Banco Horizonte S.A.' }]}
        />
        <DeadlineCalculator defaultPublicationDate="2026-05-04" defaultDays={15} />
        <LgpdPrivacyCenter />
        <JurisprudenceSearch
          precedents={[
            {
              id: 'p1',
              tribunal: 'STJ',
              code: 'Súmula 381',
              title: 'Contratos Bancários',
              summary: 'Vedado conhecer de ofício a abusividade.',
              formattedCitation: 'STJ, Súmula 381.',
            },
          ]}
        />
      </>,
    )

    await expectNoA11yViolations(container)
  })
})
