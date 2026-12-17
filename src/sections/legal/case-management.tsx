import { AlertTriangle, Eye, Scale, RefreshCw, ShieldAlert } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card, CardContent, CardHeader } from '../../components/card/card'
import { Combobox, type ComboboxOption } from '../../components/combobox/combobox'
import { CopyButton } from '../../components/copy-button/copy-button'
import { DataTable, type DataTableColumn } from '../../components/data-table/data-table'
import { Drawer } from '../../components/drawer/drawer'
import { MaskedInput } from '../../components/masked-input/masked-input'
import { Select } from '../../components/select/select'
import { Timeline, type TimelineItem } from '../../components/timeline/timeline'
import { cn } from '../../lib/cn'
import {
  Article,
  Box,
  Grid,
  Heading,
  Inline,
  List,
  ListItem,
  Region,
  Span,
  Stack,
  Text,
} from '../../primitives'
import { CitationBadge } from '../ai/citation'
import { DataToolbar, type DataToolbarFilter } from '../data/data-toolbar'
import { KeyValueList, type KeyValueItem } from '../data/key-value-list'
import {
  legalCaseStatusMeta,
  type LegalArea,
  type LegalCaseStatus,
  type LegalMovementCategory,
  type LegalTribunal,
} from '../../domains/legal/legal.domain'

export interface LegalCaseRecord {
  id: string
  cnj: string
  title: string
  tribunal: LegalTribunal
  area: LegalArea
  phase: string
  status: LegalCaseStatus
  /** ISO date or human label of the next fatal deadline, if any. */
  fatalDeadline?: string
  /** Days remaining until fatal deadline; <= 3 highlights as urgent. */
  daysToDeadline?: number
  lastMovement: string
  lastSyncSource?: 'DataJud' | 'DJEN'
  responsibleLawyer: string
  courtUnit?: string
  caseValue?: string
  judicialSecrecy?: boolean
}

export interface ProcessSearchFilters {
  query: string
  cnj: string
  tribunal: string
  area: string
  phase: string
  status: string
}

export interface ProcessSearchToolbarProps {
  /** Current filter state. */
  filters: ProcessSearchFilters
  /** Callback fired whenever any filter changes. */
  onFiltersChange: (next: ProcessSearchFilters) => void
  /** Optional autocomplete suggestions for CNJ, party, CPF/CNPJ, or OAB. */
  suggestions?: ComboboxOption[]
  /** Optional callback to trigger DataJud/DJEN sync. */
  onSync?: () => void
  className?: string
}

const TRIBUNAL_OPTIONS = [
  { value: 'all', label: 'Todos os tribunais' },
  { value: 'TJSP', label: 'TJSP' },
  { value: 'TRT-2', label: 'TRT-2' },
  { value: 'TRF-3', label: 'TRF-3' },
  { value: 'STJ', label: 'STJ' },
]

const AREA_OPTIONS = [
  { value: 'all', label: 'Todas as áreas' },
  { value: 'Cível', label: 'Cível' },
  { value: 'Trabalhista', label: 'Trabalhista' },
  { value: 'Tributário', label: 'Tributário' },
  { value: 'Família', label: 'Família' },
  { value: 'Empresarial', label: 'Empresarial' },
]

const PHASE_OPTIONS = [
  { value: 'all', label: 'Todas as fases' },
  { value: 'Conhecimento', label: 'Conhecimento' },
  { value: 'Recursal', label: 'Recursal' },
  { value: 'Execução', label: 'Execução' },
]

const STATUS_OPTIONS = [
  { value: 'all', label: 'Todos os status' },
  { value: 'Ativo', label: 'Ativo' },
  { value: 'Suspenso', label: 'Suspenso' },
  { value: 'Arquivado', label: 'Arquivado' },
  { value: 'Em recurso', label: 'Em recurso' },
]

/**
 * Search and filter toolbar for legal proceedings supporting CNJ mask, party/OAB lookup,
 * and tribunal, legal area, procedural phase, and status filters.
 */
export function ProcessSearchToolbar({
  filters,
  onFiltersChange,
  suggestions = [],
  onSync,
  className,
}: ProcessSearchToolbarProps) {
  const activeChips = useMemo<DataToolbarFilter[]>(() => {
    const chips: DataToolbarFilter[] = []
    if (filters.cnj.trim()) {
      chips.push({ id: 'cnj', label: `CNJ: ${filters.cnj}` })
    }
    if (filters.tribunal && filters.tribunal !== 'all') {
      chips.push({ id: 'tribunal', label: `Tribunal: ${filters.tribunal}` })
    }
    if (filters.area && filters.area !== 'all') {
      chips.push({ id: 'area', label: `Área: ${filters.area}` })
    }
    if (filters.phase && filters.phase !== 'all') {
      chips.push({ id: 'phase', label: `Fase: ${filters.phase}` })
    }
    if (filters.status && filters.status !== 'all') {
      chips.push({ id: 'status', label: `Status: ${filters.status}` })
    }
    return chips
  }, [filters])

  const handleRemoveFilter = (id: string) => {
    if (id === 'cnj') onFiltersChange({ ...filters, cnj: '' })
    if (id === 'tribunal') onFiltersChange({ ...filters, tribunal: 'all' })
    if (id === 'area') onFiltersChange({ ...filters, area: 'all' })
    if (id === 'phase') onFiltersChange({ ...filters, phase: 'all' })
    if (id === 'status') onFiltersChange({ ...filters, status: 'all' })
  }

  return (
    <Region aria-label="Pesquisa e filtros de processos" className={cn('w-full', className)}>
      <Stack space={3}>
        <DataToolbar
          searchValue={filters.query}
          onSearchChange={(query) => onFiltersChange({ ...filters, query })}
          searchLabel="Buscar por parte, CPF/CNPJ ou OAB"
          searchPlaceholder="Parte, CPF/CNPJ ou OAB..."
          filters={activeChips}
          onRemoveFilter={handleRemoveFilter}
          actions={
            onSync ? (
              <Button
                variant="secondary"
                size="sm"
                onClick={onSync}
                startIcon={<RefreshCw className="size-4" aria-hidden="true" />}
              >
                Sincronizar DataJud
              </Button>
            ) : undefined
          }
        />

        <Grid columns={3} space={3}>
          <MaskedInput
            label="Número CNJ"
            mask="9999999-99.9999.9.99.9999"
            placeholder="0000000-00.0000.0.00.0000"
            value={filters.cnj}
            onValueChange={(cnj) => onFiltersChange({ ...filters, cnj })}
          />
          {suggestions.length > 0 ? (
            <Combobox
              label="Busca rápida (CNJ / OAB)"
              options={suggestions}
              value={filters.query}
              onValueChange={(query) => onFiltersChange({ ...filters, query })}
              placeholder="Selecionar registro..."
            />
          ) : null}
          <Select
            label="Tribunal"
            options={TRIBUNAL_OPTIONS}
            value={filters.tribunal || 'all'}
            onValueChange={(value) =>
              onFiltersChange({ ...filters, tribunal: value ?? 'all' })
            }
          />
          <Select
            label="Área"
            options={AREA_OPTIONS}
            value={filters.area || 'all'}
            onValueChange={(value) =>
              onFiltersChange({ ...filters, area: value ?? 'all' })
            }
          />
          <Select
            label="Fase"
            options={PHASE_OPTIONS}
            value={filters.phase || 'all'}
            onValueChange={(value) =>
              onFiltersChange({ ...filters, phase: value ?? 'all' })
            }
          />
          <Select
            label="Status"
            options={STATUS_OPTIONS}
            value={filters.status || 'all'}
            onValueChange={(value) =>
              onFiltersChange({ ...filters, status: value ?? 'all' })
            }
          />
        </Grid>
      </Stack>
    </Region>
  )
}

export interface CaseListProps {
  /** Proceedings rendered in the data table. */
  cases: LegalCaseRecord[]
  /** Optional batch action callback receiving selected case IDs. */
  onBatchExport?: (selectedIds: string[]) => void
  /** Optional callback when a case is opened in the quick drawer. */
  onSelectCase?: (record: LegalCaseRecord) => void
  /** Optional page size for client-side pagination. */
  pageSize?: number
  className?: string
}

/**
 * Proceedings table with sticky CNJ column, batch selection, fatal-deadline alerts,
 * DataJud/DJEN sync metadata, and a side quick-preview Drawer.
 */
export function CaseList({
  cases,
  onBatchExport,
  onSelectCase,
  pageSize = 10,
  className,
}: CaseListProps) {
  const [previewCase, setPreviewCase] = useState<LegalCaseRecord | null>(null)

  const handleOpenPreview = (record: LegalCaseRecord) => {
    setPreviewCase(record)
    onSelectCase?.(record)
  }

  const columns: DataTableColumn<LegalCaseRecord>[] = [
    {
      key: 'cnj',
      header: 'Processo (CNJ)',
      sticky: 'left',
      sortable: true,
      cell: (row) => (
        <Stack space={1}>
          <Span className="font-mono text-xs font-semibold text-am-foreground">
            {row.cnj}
          </Span>
          <Text variant="caption" className="text-am-muted">
            {row.title}
          </Text>
        </Stack>
      ),
    },
    {
      key: 'tribunal',
      header: 'Tribunal / Área',
      sortable: true,
      cell: (row) => (
        <Inline space={1}>
          <Badge tone="neutral">
            {row.tribunal}
          </Badge>
          <Badge tone="primary">
            {row.area}
          </Badge>
        </Inline>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      cell: (row) => {
        const meta = legalCaseStatusMeta[row.status]
        return (
          <Badge tone={meta.tone}>
            {meta.label}
          </Badge>
        )
      },
    },
    {
      key: 'fatalDeadline',
      header: 'Prazo Fatal',
      sortable: true,
      cell: (row) => {
        if (!row.fatalDeadline) {
          return <Span className="text-xs text-am-muted">Sem prazo aberto</Span>
        }
        const urgent = row.daysToDeadline !== undefined && row.daysToDeadline <= 3
        return (
          <Inline space={1}>
            {urgent ? (
              <AlertTriangle className="size-4 text-am-danger" aria-hidden="true" />
            ) : null}
            <Badge tone={urgent ? 'danger' : 'warning'}>
              {row.fatalDeadline}
              {row.daysToDeadline !== undefined ? ` (${row.daysToDeadline}d)` : ''}
            </Badge>
          </Inline>
        )
      },
    },
    {
      key: 'lastMovement',
      header: 'Último Andamento',
      cell: (row) => (
        <Stack space={1}>
          <Text variant="caption" className="line-clamp-2">
            {row.lastMovement}
          </Text>
          {row.lastSyncSource ? (
            <Span className="text-[11px] font-medium text-am-muted">
              Via {row.lastSyncSource}
            </Span>
          ) : null}
        </Stack>
      ),
    },
    {
      key: 'responsibleLawyer',
      header: 'Responsável',
      sortable: true,
    },
    {
      key: 'actions',
      header: 'Ações',
      sticky: 'right',
      align: 'right',
      cell: (row) => (
        <Button
          variant="tertiary"
          size="sm"
          onClick={() => handleOpenPreview(row)}
          aria-label={`Visualizar processo ${row.cnj}`}
          startIcon={<Eye className="size-4" aria-hidden="true" />}
        >
          Resumo
        </Button>
      ),
    },
  ]

  return (
    <Region aria-label="Carteira de processos" className={cn('w-full', className)}>
      <DataTable
        data={cases}
        columns={columns}
        caption="Processos judiciais sincronizados"
        regionLabel="Tabela de processos judiciais"
        selectable
        pageSize={pageSize}
        batchActions={
          onBatchExport
            ? (selectedIds) => (
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => onBatchExport(selectedIds)}
                >
                  Exportar selecionados ({selectedIds.length})
                </Button>
              )
            : undefined
        }
        emptyTitle="Nenhum processo encontrado"
        emptyDescription="Ajuste os filtros de tribunal, área ou número CNJ para localizar registros."
      />

      <Drawer
        open={previewCase !== null}
        onOpenChange={(open) => {
          if (!open) setPreviewCase(null)
        }}
        side="right"
        title={previewCase ? `Processo ${previewCase.cnj}` : 'Resumo do processo'}
        description={previewCase?.title}
        footer={
          previewCase ? (
            <Inline space={2}>
              <CopyButton value={previewCase.cnj} label="Copiar CNJ" />
              <Button variant="primary" size="sm" onClick={() => setPreviewCase(null)}>
                Fechar
              </Button>
            </Inline>
          ) : null
        }
      >
        {previewCase ? (
          <Stack space={4}>
            <KeyValueList
              columns={1}
              label="Dados resumidos do processo"
              items={[
                { label: 'Tribunal', value: previewCase.tribunal },
                { label: 'Área / Fase', value: `${previewCase.area} • ${previewCase.phase}` },
                { label: 'Responsável', value: previewCase.responsibleLawyer },
                { label: 'Vara / Comarca', value: previewCase.courtUnit ?? 'Não informada' },
                { label: 'Valor da causa', value: previewCase.caseValue ?? 'Não informado' },
                {
                  label: 'Prazo fatal',
                  value: previewCase.fatalDeadline ?? 'Sem prazo em aberto',
                },
                { label: 'Último andamento', value: previewCase.lastMovement },
              ]}
            />
          </Stack>
        ) : null}
      </Drawer>
    </Region>
  )
}

export interface CaseParty {
  name: string
  document?: string
  lawyer?: string
  oab?: string
}

export interface CaseDetailHeaderProps {
  /** Standard 20-digit CNJ identifier. */
  cnj: string
  /** Case title or action class summary. */
  title: string
  status: LegalCaseStatus
  proceduralClass: string
  subject: string
  courtUnit: string
  caseValue: string
  judicialSecrecy?: boolean
  activeParties: readonly CaseParty[]
  passiveParties: readonly CaseParty[]
  className?: string
}

/**
 * Case detail header featuring a copyable CNJ identifier, structured procedural metadata,
 * secrecy badge, and Active vs. Passive parties with their respective counsel.
 */
export function CaseDetailHeader({
  cnj,
  title,
  status,
  proceduralClass,
  subject,
  courtUnit,
  caseValue,
  judicialSecrecy = false,
  activeParties,
  passiveParties,
  className,
}: CaseDetailHeaderProps) {
  const statusMeta = legalCaseStatusMeta[status]
  const metadataItems: KeyValueItem[] = [
    { label: 'Classe processual', value: proceduralClass },
    { label: 'Assunto principal', value: subject },
    { label: 'Vara / Comarca', value: courtUnit },
    { label: 'Valor da causa', value: caseValue },
    {
      label: 'Segredo de justiça',
      value: judicialSecrecy ? 'Sim (acesso restrito)' : 'Não (público)',
    },
  ]

  return (
    <Article
      aria-label={`Cabeçalho do processo ${cnj}`}
      className={cn(
        'rounded-am-lg border border-am-border bg-am-surface p-6 shadow-am-sm',
        className,
      )}
    >
      <Stack space={5}>
        <Box className="flex flex-wrap items-start justify-between gap-4">
          <Stack space={1}>
            <Inline space={2}>
              <Scale className="size-5 text-am-primary" aria-hidden="true" />
              <Heading level={2} className="font-mono text-lg">
                {cnj}
              </Heading>
              <CopyButton value={cnj} label="Copiar CNJ" copiedLabel="CNJ copiado" />
            </Inline>
            <Text variant="body-small" className="text-am-muted">
              {title}
            </Text>
          </Stack>

          <Inline space={2}>
            <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
            {judicialSecrecy ? (
              <Badge tone="warning">
                <Inline space={1}>
                  <ShieldAlert className="size-3.5" aria-hidden="true" />
                  <Span>Segredo de justiça</Span>
                </Inline>
              </Badge>
            ) : null}
          </Inline>
        </Box>

        <KeyValueList
          items={metadataItems}
          columns={3}
          label="Metadados processuais"
        />

        <Grid columns={2} space={4}>
          <Card variant="outlined">
            <CardHeader>
              <Heading level={3} className="text-sm font-semibold">
                Polo Ativo (Autor / Requerente)
              </Heading>
            </CardHeader>
            <CardContent>
              <List className="space-y-2">
                {activeParties.map((party, index) => (
                  <ListItem key={`${party.name}-${index}`}>
                    <Stack space={1}>
                      <Text variant="body-small" className="font-semibold">
                        {party.name}
                      </Text>
                      {party.lawyer ? (
                        <Text variant="caption" className="text-am-muted">
                          Adv.: {party.lawyer}
                          {party.oab ? ` (${party.oab})` : ''}
                        </Text>
                      ) : null}
                    </Stack>
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>

          <Card variant="outlined">
            <CardHeader>
              <Heading level={3} className="text-sm font-semibold">
                Polo Passivo (Réu / Requerido)
              </Heading>
            </CardHeader>
            <CardContent>
              <List className="space-y-2">
                {passiveParties.map((party, index) => (
                  <ListItem key={`${party.name}-${index}`}>
                    <Stack space={1}>
                      <Text variant="body-small" className="font-semibold">
                        {party.name}
                      </Text>
                      {party.lawyer ? (
                        <Text variant="caption" className="text-am-muted">
                          Adv.: {party.lawyer}
                          {party.oab ? ` (${party.oab})` : ''}
                        </Text>
                      ) : null}
                    </Stack>
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>
      </Stack>
    </Article>
  )
}

export interface ProceduralMovement {
  id: string
  category: LegalMovementCategory
  title: string
  description?: string
  timestamp: string
  dateTime?: string
  status?: 'completed' | 'current' | 'upcoming' | 'error'
  precedentCitation?: {
    index: number | string
    label: string
    href?: string
  }
}

export interface ProceduralTimelineProps {
  /** Chronological procedural movements and gazette publications. */
  movements: readonly ProceduralMovement[]
  /** Optional callback when a precedent citation badge is clicked. */
  onSelectPrecedent?: (movement: ProceduralMovement) => void
  className?: string
}

const MOVEMENT_FILTERS: Array<'Todas' | LegalMovementCategory> = [
  'Todas',
  'Intimações',
  'Despachos',
  'Sentenças',
  'Petições',
]

/**
 * Chronological procedural timeline with category filters (Intimações, Despachos,
 * Sentenças, Petições) and linked precedent badges.
 */
export function ProceduralTimeline({
  movements,
  onSelectPrecedent,
  className,
}: ProceduralTimelineProps) {
  const [activeFilter, setActiveFilter] = useState<'Todas' | LegalMovementCategory>('Todas')

  const filteredMovements = useMemo(
    () =>
      activeFilter === 'Todas'
        ? movements
        : movements.filter((item) => item.category === activeFilter),
    [activeFilter, movements],
  )

  const timelineItems: TimelineItem[] = filteredMovements.map((movement) => ({
    id: movement.id,
    title: movement.title,
    description: movement.description,
    timestamp: movement.timestamp,
    dateTime: movement.dateTime,
    status: movement.status ?? 'completed',
    meta: (
      <Inline space={2}>
        <Badge tone="neutral">
          {movement.category}
        </Badge>
        {movement.precedentCitation ? (
          <CitationBadge
            index={movement.precedentCitation.index}
            label={movement.precedentCitation.label}
            href={movement.precedentCitation.href}
            onClick={
              movement.precedentCitation.href
                ? undefined
                : () => onSelectPrecedent?.(movement)
            }
          />
        ) : null}
      </Inline>
    ),
  }))

  return (
    <Region aria-label="Linha do tempo processual" className={cn('w-full', className)}>
      <Stack space={4}>
        <Box className="flex flex-wrap items-center justify-between gap-3">
          <Heading level={3} className="text-base font-semibold">
            Movimentações e Publicações
          </Heading>
          <Inline space={2}>
            {MOVEMENT_FILTERS.map((filter) => (
              <Button
                key={filter}
                size="sm"
                variant={activeFilter === filter ? 'primary' : 'secondary'}
                aria-pressed={activeFilter === filter}
                onClick={() => setActiveFilter(filter)}
              >
                {filter}
              </Button>
            ))}
          </Inline>
        </Box>

        <Timeline
          items={timelineItems}
          ariaLabel="Movimentações processuais"
          variant="cards"
        />
      </Stack>
    </Region>
  )
}
